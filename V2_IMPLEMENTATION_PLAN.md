# BuildFlow ERP v2 Implementation Plan
## Architecture Upgrade: v1 → v2 Pilot Launch Readiness

**Document Version**: 1.0  
**Created**: March 9, 2026  
**Target Completion**: 6-7 weeks  
**Goal**: Enable first 5 pilot customers in Singapore

---

## Executive Summary

BuildFlow v1 has a **70% complete foundation** with production-ready multi-tenancy, RBAC, and core modules. This plan addresses **14 critical gaps** blocking pilot launch across security, compliance, and mobile features.

**Status Overview**:
- ✅ **Strong**: Multi-tenancy isolation, capability-based RBAC, attendance workflows, document management
- ⚠️ **Needs Work**: GPS geofencing, offline sync, Malaysia compliance calculations, internationalization
- ❌ **Missing**: JWT token security hardening, cloud file storage, automated expiry alerts, overtime UI

**Timeline**: 30-37 days (single developer) | 25-30 days (2 developers in parallel)

---

## Phase 1: Backend Security & Compliance (Week 1-2)

### 1.1 JWT Token Security Enhancement ⚡ HIGH PRIORITY

**Problem**: Access tokens expire in 1 hour (should be 15 minutes per security requirement)

**Files to Modify**:
- `backend/src/main/java/com/construction/erp/auth/security/JwtTokenProvider.java` (Lines 24-28)
- `backend/src/main/resources/application.properties`

**Implementation**:
```properties
# application.properties
jwt.access-token.expiration=900000     # 15 minutes (was 3600000)
jwt.refresh-token.expiration=604800000 # 7 days (no change)
```

**Frontend Update Required**:
- Update `frontend/src/services/api.js` token refresh interceptor to handle more frequent refreshes
- Test: Log in → wait 16 min → API call should auto-refresh without logout

**Effort**: 2 hours  
**Priority**: HIGH (security best practice)

---

### 1.2 GPS Geofencing Validation Service ⚡ HIGH PRIORITY

**Problem**: Backend captures GPS coordinates but performs ZERO validation against site boundaries. Attendance fraud risk.

**Files to Create**:
```
backend/src/main/java/com/construction/erp/attendance/service/GeofenceService.java
backend/src/main/resources/db/migration/V20__Add_Geofence_Radius.sql
```

**Files to Modify**:
- `backend/src/main/java/com/construction/erp/attendance/service/AttendanceService.java` (Line 265-291)
- `backend/src/main/java/com/construction/erp/project/entity/Project.java` (Add geofenceRadiusMeters field)

**Database Migration**:
```sql
-- V20__Add_Geofence_Radius.sql
ALTER TABLE projects 
  ADD COLUMN geofence_radius_meters INT DEFAULT 100 
  COMMENT 'Geofence radius for attendance validation (meters)';
```

**GeofenceService Algorithm** (Haversine Formula):
```java
@Service
public class GeofenceService {
    
    public boolean isWithinGeofence(
        BigDecimal checkInLat, 
        BigDecimal checkInLng, 
        UUID projectId
    ) {
        Project project = projectRepository.findById(projectId)
            .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        
        if (project.getLatitude() == null || project.getLongitude() == null) {
            return true; // Skip validation if site coordinates not set
        }
        
        double distance = haversineDistance(
            checkInLat.doubleValue(), checkInLng.doubleValue(),
            project.getLatitude().doubleValue(), project.getLongitude().doubleValue()
        );
        
        return distance <= project.getGeofenceRadiusMeters();
    }
    
    private double haversineDistance(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371000; // Earth radius in meters
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                   Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                   Math.sin(dLon/2) * Math.sin(dLon/2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    }
}
```

**Integration in AttendanceService**:
```java
// In checkIn() method around line 280
GeofenceValidationResult validation = geofenceService.validateLocation(
    request.getGpsLatitude(), 
    request.getGpsLongitude(), 
    request.getProjectId()
);

attendance.setIsWithinGeofence(validation.isWithinFence());
attendance.setGpsAccuracyMeters(validation.getDistanceFromSite());
```

**Decision**: Non-blocking for pilot (logs warning, doesn't reject check-in) to avoid GPS drift false positives.

**Verification**:
- Worker checks in 150m from site → `is_within_geofence=false` in DB
- HR views "Attendance Anomalies" report → sees flagged entry

**Effort**: 1 day  
**Priority**: HIGH (fraud prevention)

---

### 1.3 Malaysia Compliance Calculations ⚡ HIGH PRIORITY

**Problem**: Payroll only calculates Singapore CPF. No EPF/SOCSO/EIS for Malaysia workers.

**Files to Create**:
```
backend/src/main/java/com/construction/erp/payroll/service/MalaysiaPayrollService.java
backend/src/main/java/com/construction/erp/payroll/dto/MalaysiaPayrollBreakdown.java
```

**Files to Modify**:
- `backend/src/main/java/com/construction/erp/payroll/service/PayrollService.java` (Add country routing)

**EPF Rate Tables** (Hardcoded for pilot, API integration later):
```java
// Employee contribution: 11% (standard)
// Employer contribution: 12-13% based on wage
private BigDecimal calculateEmployerEPF(BigDecimal monthlyWage) {
    if (monthlyWage.compareTo(new BigDecimal("5000")) <= 0) {
        return monthlyWage.multiply(new BigDecimal("0.13")); // 13%
    } else {
        return monthlyWage.multiply(new BigDecimal("0.12")); // 12%
    }
}
```

**SOCSO Contribution Table** (Category 1-4):
```java
// Monthly wage bands (simplified)
// < RM 1,000: RM 10.50 (employee) + RM 38.00 (employer)
// RM 1,001-2,000: RM 20.50 + RM 71.50
// RM 2,001-3,000: RM 30.50 + RM 105.00
// > RM 3,000: RM 39.50 + RM 140.00
```

**EIS Calculation**:
```java
// 0.2% employee + 0.2% employer if monthly wage < RM 5,000
if (monthlyWage.compareTo(new BigDecimal("5000")) < 0) {
    BigDecimal eis = monthlyWage.multiply(new BigDecimal("0.002"));
    employeeEis = eis;
    employerEis = eis;
}
```

**Country Routing in PayrollService**:
```java
public PayrollCalculationResult calculatePayroll(UUID workerId, LocalDate periodStart, LocalDate periodEnd) {
    Worker worker = workerRepository.findById(workerId).orElseThrow();
    Organization org = organizationRepository.findById(worker.getTenantId()).orElseThrow();
    
    if ("MYS".equals(org.getCountryCode())) {
        return malaysiaPayrollService.calculate(worker, periodStart, periodEnd);
    } else {
        return calculateSingaporePayroll(worker, periodStart, periodEnd); // Existing CPF logic
    }
}
```

**Verification**:
- Generate payslip for worker with MYR 3,000 salary:
  - EPF: Employee RM 330 (11%) + Employer RM 390 (13%)
  - SOCSO: Employee RM 30.50 + Employer RM 105.00
  - EIS: Employee RM 6 (0.2%) + Employer RM 6 (0.2%)

**Effort**: 2 days  
**Priority**: HIGH (compliance requirement for Malaysia market)

---

### 1.4 Worker Entity Compliance Fields

**Problem**: Missing `cidbCardNo`, `cpfNo`, `wageType` fields required for compliance tracking.

**Files to Modify**:
- `backend/src/main/java/com/construction/erp/worker/entity/Worker.java`
- `backend/src/main/java/com/construction/erp/worker/enums/DocumentType.java`

**Files to Create**:
```
backend/src/main/resources/db/migration/V21__Add_Compliance_Fields_Worker.sql
```

**Database Migration**:
```sql
-- V21__Add_Compliance_Fields_Worker.sql
ALTER TABLE workers 
  ADD COLUMN cidb_card_no VARCHAR(50) NULL COMMENT 'MY: CIDB Green Card number',
  ADD COLUMN cidb_card_expiry DATE NULL COMMENT 'MY: CIDB expiry date',
  ADD COLUMN cpf_no VARCHAR(20) NULL COMMENT 'SG: CPF account number',
  ADD COLUMN wage_type ENUM('DAILY','HOURLY','MONTHLY') NOT NULL DEFAULT 'MONTHLY',
  ADD INDEX idx_cidb_card_expiry (cidb_card_expiry),
  ADD INDEX idx_work_permit_expiry (work_permit_expiry);

-- Update DocumentType enum validation
ALTER TABLE worker_documents 
  MODIFY COLUMN doc_type ENUM(
    'IC','PASSPORT','WORK_PERMIT','VISA',
    'CERTIFICATION','MEDICAL','CIDB_CARD','OTHER'
  ) NOT NULL;
```

**Java Entity Update**:
```java
@Entity
public class Worker extends BaseEntity {
    // ... existing fields ...
    
    @Column(name = "cidb_card_no", length = 50)
    private String cidbCardNo;
    
    @Column(name = "cidb_card_expiry")
    private LocalDate cidbCardExpiry;
    
    @Column(name = "cpf_no", length = 20)
    private String cpfNo;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "wage_type", nullable = false)
    private WageType wageType = WageType.MONTHLY;
}

public enum WageType {
    DAILY,    // Daily wage workers (common in construction)
    HOURLY,   // Hourly rate workers
    MONTHLY   // Fixed monthly salary
}
```

**Frontend Form Update**:
- Add fields to worker profile creation/edit forms
- Conditional display: Show CIDB fields only for Malaysia organizations

**Verification**:
- Create Malaysian worker → CIDB card number + expiry fields appear
- Document upload modal shows "CIDB Green Card" option
- Expiry alert triggers at 60/30/7 days before CIDB expiry

**Effort**: 1 day  
**Priority**: MEDIUM (required for full Malaysia compliance)

---

## Phase 2: Frontend Mobile & Offline (Week 3-4)

### 2.1 Vite PWA Plugin & Auto Service Worker

**Problem**: Manual service worker maintenance, no cache versioning, no update notifications.

**Files to Modify**:
- `frontend/vite.config.js`
- `frontend/package.json`

**Files to Remove**:
- `frontend/public/service-worker.js` (replaced by auto-generated)
- `frontend/src/utils/registerSW.js` (replaced by plugin)

**Installation**:
```bash
cd frontend
npm install vite-plugin-pwa workbox-window -D
```

**Vite Config**:
```javascript
// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      strategies: 'generateSW',
      devOptions: {
        enabled: false // Disable in dev to avoid conflicts
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\.buildflow\.com\/api\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 3600 // 1 hour
              },
              networkTimeoutSeconds: 10
            }
          },
          {
            urlPattern: /^https:\/\/.*\.(jpg|jpeg|png|gif|svg)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'image-cache',
              expiration: {
                maxEntries: 200,
                maxAgeSeconds: 86400 // 1 day
              }
            }
          }
        ]
      },
      manifest: {
        name: 'BuildFlow ERP',
        short_name: 'BuildFlow',
        description: 'Construction ERP for Singapore & Malaysia',
        theme_color: '#667eea',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ],
        shortcuts: [
          {
            name: 'Dashboard',
            url: '/app/dashboard',
            icons: [{ src: '/icon-192.png', sizes: '192x192' }]
          },
          {
            name: 'Check Attendance',
            url: '/worker/attendance',
            icons: [{ src: '/icon-192.png', sizes: '192x192' }]
          }
        ]
      }
    })
  ]
});
```

**Update Notification Component**:
```javascript
// src/components/UpdateNotification.jsx
import { useRegisterSW } from 'virtual:pwa-register/react';

export function UpdateNotification() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!needRefresh) return null;

  return (
    <Snackbar open={needRefresh}>
      <Alert severity="info" action={
        <Button onClick={() => updateServiceWorker(true)}>
          Update Now
        </Button>
      }>
        New version available!
      </Alert>
    </Snackbar>
  );
}
```

**Verification**:
- Build production → service worker auto-generated
- Deploy new version → users see "Update Now" prompt
- Offline mode → static assets load from cache

**Effort**: 4 hours  
**Priority**: HIGH (foundation for offline capability)

---

### 2.2 IndexedDB + Offline Action Queue ⚡ CRITICAL

**Problem**: No client-side database. Offline check-ins are lost. Construction sites have poor connectivity.

**Files to Create**:
```
frontend/src/services/offlineStorage.js
frontend/src/services/syncService.js
frontend/src/hooks/useOfflineSync.js
```

**Files to Modify**:
- `frontend/src/modules/attendance/AttendanceModule.jsx`
- `frontend/src/App.jsx` (Add sync manager)

**IndexedDB Schema**:
```javascript
// offlineStorage.js
import { openDB } from 'idb';

const DB_NAME = 'BuildFlowOffline';
const DB_VERSION = 1;

export const offlineDB = await openDB(DB_NAME, DB_VERSION, {
  upgrade(db) {
    // Attendance queue
    if (!db.objectStoreNames.contains('attendanceQueue')) {
      const store = db.createObjectStore('attendanceQueue', { 
        keyPath: 'id', 
        autoIncrement: true 
      });
      store.createIndex('timestamp', 'timestamp');
      store.createIndex('status', 'status'); // 'pending' | 'synced' | 'failed'
    }
    
    // Offline cache for read-only data
    if (!db.objectStoreNames.contains('offlineCache')) {
      db.createObjectStore('offlineCache', { keyPath: 'key' });
    }
    
    // Sync log
    if (!db.objectStoreNames.contains('syncLog')) {
      const log = db.createObjectStore('syncLog', { 
        keyPath: 'id', 
        autoIncrement: true 
      });
      log.createIndex('timestamp', 'timestamp');
    }
  }
});

export const queueAttendance = async (data) => {
  return offlineDB.add('attendanceQueue', {
    ...data,
    timestamp: Date.now(),
    status: 'pending'
  });
};

export const getPendingActions = async () => {
  return offlineDB.getAllFromIndex('attendanceQueue', 'status', 'pending');
};

export const markAsSynced = async (id) => {
  const item = await offlineDB.get('attendanceQueue', id);
  if (item) {
    item.status = 'synced';
    await offlineDB.put('attendanceQueue', item);
  }
};
```

**Sync Service**:
```javascript
// syncService.js
import { getPendingActions, markAsSynced } from './offlineStorage';
import { attendanceService } from './attendanceService';

export const syncPendingActions = async () => {
  if (!navigator.onLine) return;
  
  const pending = await getPendingActions();
  const results = { success: 0, failed: 0 };
  
  for (const item of pending) {
    try {
      // Send to backend
      await attendanceService.saveAttendance({
        workerId: item.workerId,
        projectId: item.projectId,
        attendanceDate: item.attendanceDate,
        timeIn: item.timeIn,
        gpsLatitude: item.gpsLatitude,
        gpsLongitude: item.gpsLongitude,
        entryMethod: 'MOBILE_GPS'
      });
      
      await markAsSynced(item.id);
      results.success++;
    } catch (error) {
      console.error('Sync failed for item', item.id, error);
      results.failed++;
      // Keep in queue for retry
    }
  }
  
  return results;
};
```

**Attendance Module Integration**:
```javascript
// AttendanceModule.jsx - Update checkIn handler
const handleCheckIn = async (data) => {
  if (!navigator.onLine) {
    // Offline mode - queue action
    await queueAttendance({
      workerId: data.workerId,
      projectId: selectedProject,
      attendanceDate: new Date().toISOString(),
      timeIn: new Date().toISOString(),
      gpsLatitude: data.gpsLatitude,
      gpsLongitude: data.gpsLongitude
    });
    
    showNotification('Saved offline. Will sync when online.', 'info');
    return;
  }
  
  // Online mode - direct API call
  try {
    await attendanceService.saveAttendance(data);
    showNotification('Check-in successful', 'success');
  } catch (error) {
    // Network error - fallback to queue
    await queueAttendance(data);
    showNotification('Saved offline due to connectivity issue', 'warning');
  }
};
```

**Background Sync on Reconnection**:
```javascript
// App.jsx
useEffect(() => {
  const handleOnline = async () => {
    console.log('Connection restored - syncing...');
    const results = await syncPendingActions();
    if (results.success > 0) {
      showNotification(`Synced ${results.success} offline actions`, 'success');
    }
  };
  
  window.addEventListener('online', handleOnline);
  return () => window.removeEventListener('online', handleOnline);
}, []);
```

**Verification**:
1. Turn off WiFi
2. Worker checks in → "Saved offline" notification
3. Inspect IndexedDB → see pending item
4. Turn on WiFi
5. Automatic sync → "Synced 1 offline action" notification
6. Backend DB → attendance record appears

**Effort**: 2 days  
**Priority**: CRITICAL (core mobile use case)

---

### 2.3 GPS Attendance Capture (Frontend) ⚡ HIGH PRIORITY

**Problem**: Frontend hardcodes `entryMethod: 'MANUAL'`. No GPS capture (Geolocation API not used).

**Files to Create**:
```
frontend/src/modules/attendance/GPSCheckInDialog.jsx
frontend/src/utils/geolocation.js
```

**Files to Modify**:
- `frontend/src/pages/worker/WorkerAttendancePage.jsx`
- `frontend/src/modules/attendance/AttendanceModule.jsx`

**Geolocation Utility**:
```javascript
// geolocation.js
export const getCurrentPosition = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        timestamp: position.timestamp
      }),
      (error) => reject(error),
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  });
};
```

**GPS Check-In Component**:
```javascript
// GPSCheckInDialog.jsx
export function GPSCheckInDialog({ open, onClose, projectId, workerId }) {
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  
  const handleGetLocation = async () => {
    setLoading(true);
    try {
      const position = await getCurrentPosition();
      setLocation(position);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  const handleCheckIn = async () => {
    const response = await attendanceService.saveAttendance({
      workerId,
      projectId,
      attendanceDate: new Date().toISOString().split('T')[0],
      timeIn: new Date().toISOString(),
      gpsLatitude: location.latitude,
      gpsLongitude: location.longitude,
      entryMethod: 'MOBILE_GPS'
    });
    
    // Show geofence validation result
    if (response.data.isWithinGeofence === false) {
      showWarning(`Location verified but ${response.data.distanceFromSite}m from site`);
    } else {
      showSuccess('Check-in successful - location verified');
    }
    
    onClose();
  };
  
  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Check In with GPS</DialogTitle>
      <DialogContent>
        {!location ? (
          <Button onClick={handleGetLocation} disabled={loading}>
            {loading ? <CircularProgress size={20} /> : 'Get My Location'}
          </Button>
        ) : (
          <Box>
            <Alert severity="success">
              Location acquired
              <Typography variant="caption" display="block">
                Accuracy: ±{location.accuracy.toFixed(0)}m
              </Typography>
            </Alert>
            <Button onClick={handleCheckIn} variant="contained" fullWidth>
              Confirm Check-In
            </Button>
          </Box>
        )}
        {error && <Alert severity="error">{error}</Alert>}
      </DialogContent>
    </Dialog>
  );
}
```

**Worker Attendance Page Integration**:
```javascript
// WorkerAttendancePage.jsx
export function WorkerAttendancePage() {
  const [showGPSDialog, setShowGPSDialog] = useState(false);
  
  return (
    <Box>
      <Button 
        variant="contained" 
        startIcon={<LocationOnIcon />}
        onClick={() => setShowGPSDialog(true)}
      >
        Check In with GPS
      </Button>
      
      <GPSCheckInDialog 
        open={showGPSDialog}
        onClose={() => setShowGPSDialog(false)}
        projectId={assignedProject}
        workerId={currentUser.id}
      />
      
      {/* Existing attendance history table */}
    </Box>
  );
}
```

**Geofence Status Display**:
```javascript
// In attendance history table
<Chip 
  icon={location.isWithinGeofence ? <CheckCircleIcon /> : <WarningIcon />}
  label={location.isWithinGeofence ? 'Location Verified' : 'Outside Site'}
  color={location.isWithinGeofence ? 'success' : 'warning'}
  size="small"
/>
```

**Verification**:
1. Worker opens attendance page
2. Clicks "Check In with GPS"
3. Browser prompts: "Allow location access?"
4. Location acquired → shows accuracy
5. Confirms check-in → backend receives lat/lng
6. Backend validates geofence → returns result
7. Frontend displays: "✓ Location verified" or "⚠ 120m from site"

**Effort**: 1.5 days  
**Priority**: HIGH (fraud prevention)

---

### 2.4 Internationalization (i18n) — Bahasa Malaysia

**Problem**: UI is English-only. Malaysia market requires Bahasa Malaysia for site workers.

**Files to Create**:
```
frontend/src/i18n/config.js
frontend/src/i18n/locales/en.json
frontend/src/i18n/locales/ms.json
frontend/src/components/LanguageSwitcher.jsx
```

**Files to Modify**:
- `frontend/src/App.jsx`
- `frontend/package.json`

**Installation**:
```bash
npm install i18next react-i18next i18next-browser-languagedetector
```

**i18n Configuration**:
```javascript
// i18n/config.js
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import en from './locales/en.json';
import ms from './locales/ms.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      ms: { translation: ms }
    },
    fallbackLng: 'en',
    supportedLngs: ['en', 'ms'],
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
```

**Translation Files** (Start with worker-facing screens):
```json
// en.json
{
  "attendance": {
    "checkIn": "Check In",
    "checkOut": "Check Out",
    "myAttendance": "My Attendance",
    "locationVerified": "Location Verified",
    "outsideSite": "Outside Site Boundary"
  },
  "tasks": {
    "myTasks": "My Tasks",
    "pending": "Pending",
    "completed": "Completed",
    "inProgress": "In Progress"
  },
  "common": {
    "save": "Save",
    "cancel": "Cancel",
    "submit": "Submit",
    "loading": "Loading..."
  }
}

// ms.json (Bahasa Malaysia)
{
  "attendance": {
    "checkIn": "Daftar Masuk",
    "checkOut": "Daftar Keluar",
    "myAttendance": "Kehadiran Saya",
    "locationVerified": "Lokasi Disahkan",
    "outsideSite": "Di Luar Sempadan Tapak"
  },
  "tasks": {
    "myTasks": "Tugasan Saya",
    "pending": "Menunggu",
    "completed": "Selesai",
    "inProgress": "Sedang Berjalan"
  },
  "common": {
    "save": "Simpan",
    "cancel": "Batal",
    "submit": "Hantar",
    "loading": "Memuatkan..."
  }
}
```

**Language Switcher Component**:
```javascript
// LanguageSwitcher.jsx
import { useTranslation } from 'react-i18next';

export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  
  return (
    <Select
      value={i18n.language}
      onChange={(e) => i18n.changeLanguage(e.target.value)}
    >
      <MenuItem value="en">English</MenuItem>
      <MenuItem value="ms">Bahasa Malaysia</MenuItem>
    </Select>
  );
}
```

**Usage in Components**:
```javascript
import { useTranslation } from 'react-i18next';

function WorkerAttendancePage() {
  const { t } = useTranslation();
  
  return (
    <Button>{t('attendance.checkIn')}</Button>
  );
}
```

**App Integration**:
```javascript
// App.jsx
import './i18n/config';

function App() {
  return (
    <I18nextProvider i18n={i18n}>
      {/* ... existing code */}
    </I18nextProvider>
  );
}
```

**Verification**:
- Browser language = `ms-MY` → UI defaults to Bahasa Malaysia
- Click language switcher → toggle to English → text changes instantly
- Worker attendance page shows "Daftar Masuk" instead of "Check In"

**Effort**: 1.5 days (initial setup + translate worker/supervisor screens)  
**Priority**: MEDIUM (required for Malaysia market expansion)

---

## Phase 3: Document Vault & Alerts (Week 5)

### 3.1 Document Expiry Alert Scheduler ⚡ COMPLIANCE

**Problem**: Documents track expiry dates but no automated notifications. MOM compliance requires 60/30/7 day alerts.

**Files to Create**:
```
backend/src/main/java/com/construction/erp/worker/scheduler/DocumentExpiryScheduler.java
backend/src/main/java/com/construction/erp/notification/dto/ExpiryAlertDTO.java
```

**Files to Modify**:
- `backend/src/main/java/com/construction/erp/notification/service/NotificationService.java`
- `backend/src/main/resources/application.properties` (Add email templates)

**Scheduler Implementation**:
```java
@Component
@Slf4j
public class DocumentExpiryScheduler {
    
    @Autowired
    private WorkerDocumentService documentService;
    
    @Autowired
    private NotificationService notificationService;
    
    @Scheduled(cron = "0 0 9 * * *") // Daily at 9 AM
    public void checkDocumentExpiries() {
        log.info("Starting document expiry check...");
        
        // Critical: 7 days
        List<WorkerDocument> expiring7Days = documentService.findExpiringWithinDays(7);
        expiring7Days.forEach(doc -> sendUrgentAlert(doc, 7));
        
        // Warning: 30 days
        List<WorkerDocument> expiring30Days = documentService.findExpiringWithinDays(30);
        expiring30Days.forEach(doc -> sendWarningAlert(doc, 30));
        
        // Notice: 60 days
        List<WorkerDocument> expiring60Days = documentService.findExpiringWithinDays(60);
        expiring60Days.forEach(doc -> sendNoticeAlert(doc, 60));
        
        log.info("Document expiry check complete. Alerts sent: {}", 
            expiring7Days.size() + expiring30Days.size() + expiring60Days.size());
    }
    
    private void sendUrgentAlert(WorkerDocument doc, int daysRemaining) {
        String message = String.format(
            "URGENT: %s for worker %s expires in %d days (Expiry: %s)",
            doc.getDocType(),
            doc.getWorker().getFullName(),
            daysRemaining,
            doc.getExpiryDate()
        );
        
        // Email to HR Manager
        notificationService.sendEmailToRole(
            doc.getTenantId(),
            "HR_MANAGER",
            "Document Expiring Soon",
            message
        );
        
        // In-app notification
        notificationService.createInAppNotification(
            doc.getTenantId(),
            NotificationType.DOCUMENT_EXPIRY,
            message,
            Priority.HIGH
        );
    }
}
```

**Repository Query**:
```java
// WorkerDocumentRepository.java
@Query("SELECT d FROM WorkerDocument d WHERE d.tenantId = :tenantId " +
       "AND d.expiryDate BETWEEN :startDate AND :endDate " +
       "AND d.status = 'VALID'")
List<WorkerDocument> findExpiringBetween(
    @Param("tenantId") UUID tenantId,
    @Param("startDate") LocalDate startDate,
    @Param("endDate") LocalDate endDate
);
```

**HR Dashboard Widget**:
```javascript
// HRDashboard.jsx
<Card>
  <CardHeader title="Expiring Documents (Next 30 Days)" />
  <CardContent>
    <Alert severity="error">
      {expiringDocuments.urgent} documents expire within 7 days
    </Alert>
    <Alert severity="warning">
      {expiringDocuments.warning} documents expire within 30 days
    </Alert>
    <Button onClick={() => navigate('/hr/document-expiry')}>
      View Details
    </Button>
  </CardContent>
</Card>
```

**Email Template** (SendGrid):
```html
Subject: {severity} Document Expiry Alert - {workerName}

Dear HR Manager,

The following document requires your attention:

Worker: {workerName}
Document Type: {documentType}
Document Number: {documentNumber}
Expiry Date: {expiryDate}
Days Remaining: {daysRemaining}

Please renew this document to maintain compliance with MOM/CIDB regulations.

View in BuildFlow: {linkToWorkerProfile}
```

**Verification**:
1. Create worker with work permit expiring in 5 days
2. Wait until next morning 9 AM
3. Check HR email inbox → "URGENT: Document expiring" email received
4. Log in as HR Manager → in-app notification badge shows "1"
5. HR dashboard widget displays "1 document expires within 7 days"

**Effort**: 1 day  
**Priority**: HIGH (compliance requirement)

---

### 3.2 Cloud File Storage (AWS S3 / Cloudflare R2)

**Problem**: Documents stored on local disk. No scalability, no multi-region support, backup complexity.

**Files to Create**:
```
backend/src/main/java/com/construction/erp/common/service/CloudStorageService.java
backend/src/main/java/com/construction/erp/common/config/S3Config.java
```

**Files to Modify**:
- `backend/pom.xml` (Add AWS SDK)
- `backend/src/main/java/com/construction/erp/worker/service/WorkerDocumentService.java`
- `backend/src/main/resources/application.properties`

**Maven Dependency**:
```xml
<!-- pom.xml -->
<dependency>
    <groupId>software.amazon.awssdk</groupId>
    <artifactId>s3</artifactId>
    <version>2.20.26</version>
</dependency>
```

**Configuration**:
```properties
# application.properties
cloud.storage.provider=S3
cloud.storage.bucket=buildflow-documents-prod
cloud.storage.region=ap-southeast-1
cloud.storage.endpoint=https://s3.ap-southeast-1.amazonaws.com

# For Cloudflare R2 (alternative):
# cloud.storage.endpoint=https://<account-id>.r2.cloudflarestorage.com
```

**Cloud Storage Service**:
```java
@Service
@Slf4j
public class CloudStorageService {
    
    private final S3Client s3Client;
    
    @Value("${cloud.storage.bucket}")
    private String bucketName;
    
    public CloudStorageService(S3Client s3Client) {
        this.s3Client = s3Client;
    }
    
    public String uploadDocument(
        MultipartFile file, 
        UUID tenantId, 
        UUID workerId
    ) throws IOException {
        String key = generateKey(tenantId, workerId, file.getOriginalFilename());
        
        PutObjectRequest request = PutObjectRequest.builder()
            .bucket(bucketName)
            .key(key)
            .contentType(file.getContentType())
            .contentLength(file.getSize())
            .metadata(Map.of(
                "tenant-id", tenantId.toString(),
                "worker-id", workerId.toString(),
                "uploaded-at", Instant.now().toString()
            ))
            .build();
        
        s3Client.putObject(request, 
            RequestBody.fromBytes(file.getBytes()));
        
        log.info("Uploaded document to S3: {}", key);
        return key;
    }
    
    public String generatePresignedUrl(String key, int expiryMinutes) {
        GetObjectRequest getRequest = GetObjectRequest.builder()
            .bucket(bucketName)
            .key(key)
            .build();
        
        S3Presigner presigner = S3Presigner.create();
        PresignRequest presignRequest = PresignGetObjectRequest.builder()
            .getObjectRequest(getRequest)
            .signatureDuration(Duration.ofMinutes(expiryMinutes))
            .build();
        
        PresignedGetObjectRequest presignedRequest = presigner.presignGetObject(presignRequest);
        return presignedRequest.url().toString();
    }
    
    private String generateKey(UUID tenantId, UUID workerId, String filename) {
        String sanitizedFilename = filename.replaceAll("[^a-zA-Z0-9._-]", "_");
        return String.format("tenants/%s/workers/%s/%s_%s",
            tenantId,
            workerId,
            UUID.randomUUID(),
            sanitizedFilename
        );
    }
}
```

**Update WorkerDocumentService**:
```java
@Service
public class WorkerDocumentService {
    
    @Autowired
    private CloudStorageService cloudStorageService;
    
    public WorkerDocumentResponse uploadDocument(
        UUID workerId,
        MultipartFile file,
        WorkerDocumentRequest request
    ) throws IOException {
        Worker worker = workerRepository.findById(workerId)
            .orElseThrow(() -> new ResourceNotFoundException("Worker not found"));
        
        // Upload to S3 instead of local filesystem
        String s3Key = cloudStorageService.uploadDocument(
            file,
            worker.getTenantId(),
            workerId
        );
        
        WorkerDocument document = new WorkerDocument();
        document.setWorker(worker);
        document.setDocType(request.getDocType());
        document.setDocNo(request.getDocNo());
        document.setIssueDate(request.getIssueDate());
        document.setExpiryDate(request.getExpiryDate());
        document.setFilePath(s3Key); // Store S3 key, not local path
        document.setStatus(DocumentStatus.VALID);
        
        workerDocumentRepository.save(document);
        return mapToResponse(document);
    }
    
    public String getDocumentDownloadUrl(UUID documentId) {
        WorkerDocument document = workerDocumentRepository.findById(documentId)
            .orElseThrow(() -> new ResourceNotFoundException("Document not found"));
        
        // Generate presigned URL valid for 5 minutes
        return cloudStorageService.generatePresignedUrl(
            document.getFilePath(),
            5
        );
    }
}
```

**S3 Bucket Structure**:
```
s3://buildflow-documents-prod/
├── tenants/
│   ├── {tenant-uuid-1}/
│   │   ├── workers/
│   │   │   ├── {worker-uuid-1}/
│   │   │   │   ├── {uuid}_work_permit.pdf
│   │   │   │   ├── {uuid}_passport.jpg
│   │   │   ├── {worker-uuid-2}/
│   │   ├── projects/
│   │   │   ├── {project-uuid}/
│   │   │       ├── daily-logs/
│   │   │       ├── invoices/
```

**Lifecycle Policy** (Auto-delete old documents):
```json
{
  "Rules": [{
    "Id": "DeleteOldUploads",
    "Status": "Enabled",
    "Filter": { "Prefix": "tenants/" },
    "Expiration": { "Days": 2190 },
    "Comment": "Delete documents after 6 years (compliance retention)"
  }]
}
```

**Verification**:
1. Upload work permit PDF via HR portal
2. Check S3 bucket → file exists at: `tenants/{tenant-id}/workers/{worker-id}/{uuid}_work_permit.pdf`
3. Click "Download" in UI → presigned URL generated → PDF downloads
4. Wait 6 minutes → presigned URL expires → 403 Forbidden

**Effort**: 1.5 days  
**Priority**: MEDIUM (production scalability)

---

## Phase 4: Final Integration & Pilot Readiness (Week 6-7)

### 4.1 Overtime Request UI

**Problem**: Backend has full OvertimeRequest workflow but NO frontend UI.

**Files to Create**:
```
frontend/src/pages/worker/OvertimeRequestPage.jsx
frontend/src/pages/supervisor/OvertimeApprovalPage.jsx
frontend/src/services/overtimeService.js
```

**Files to Modify**:
- `frontend/src/config/roleConfig.js` (Add menu items)

**Worker Request Form**:
```javascript
// OvertimeRequestPage.jsx
export function OvertimeRequestPage() {
  const { control, handleSubmit } = useForm();
  const { showNotification } = useNotifications();
  
  const onSubmit = async (data) => {
    try {
      await overtimeService.createRequest({
        projectId: data.projectId,
        hours: data.hours,
        requestDate: data.date,
        reason: data.reason,
        urgent: data.urgent
      });
      showNotification('Overtime request submitted', 'success');
    } catch (error) {
      showNotification('Failed to submit request', 'error');
    }
  };
  
  return (
    <Card>
      <CardHeader title="Request Overtime" />
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Controller
            name="projectId"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth>
                <InputLabel>Project</InputLabel>
                <Select {...field}>
                  {projects.map(p => (
                    <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          />
          
          <TextField
            label="Overtime Hours"
            type="number"
            inputProps={{ step: 0.5, min: 0.5, max: 12 }}
          />
          
          <TextField
            label="Date"
            type="date"
            InputLabelProps={{ shrink: true }}
          />
          
          <TextField
            label="Reason"
            multiline
            rows={3}
            placeholder="Explain why overtime is needed"
          />
          
          <FormControlLabel
            control={<Checkbox />}
            label="Urgent (requires immediate approval)"
          />
          
          <Button type="submit" variant="contained">
            Submit Request
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
```

**Supervisor Approval Page**:
```javascript
// OvertimeApprovalPage.jsx
export function OvertimeApprovalPage() {
  const [requests, setRequests] = useState([]);
  
  const handleApprove = async (requestId) => {
    await overtimeService.updateStatus(requestId, 'APPROVED');
    showNotification('Overtime request approved', 'success');
    refreshRequests();
  };
  
  const handleReject = async (requestId) => {
    await overtimeService.updateStatus(requestId, 'REJECTED');
    showNotification('Overtime request rejected', 'info');
    refreshRequests();
  };
  
  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Worker</TableCell>
            <TableCell>Project</TableCell>
            <TableCell>Date</TableCell>
            <TableCell>Hours</TableCell>
            <TableCell>Reason</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {requests.map(req => (
            <TableRow key={req.id}>
              <TableCell>{req.worker.name}</TableCell>
              <TableCell>{req.project.name}</TableCell>
              <TableCell>{formatDate(req.requestDate)}</TableCell>
              <TableCell>{req.hours}h</TableCell>
              <TableCell>
                {req.urgent && <Chip label="URGENT" color="error" size="small" />}
                {req.reason}
              </TableCell>
              <TableCell>
                <Chip label={req.status} color={statusColor(req.status)} />
              </TableCell>
              <TableCell>
                {req.status === 'PENDING' && (
                  <>
                    <IconButton onClick={() => handleApprove(req.id)} color="success">
                      <CheckIcon />
                    </IconButton>
                    <IconButton onClick={() => handleReject(req.id)} color="error">
                      <CloseIcon />
                    </IconButton>
                  </>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
```

**Add Menu Items**:
```javascript
// roleConfig.js
export const CAPABILITY_MENUS = {
  WORKER: [
    // ... existing items
    {
      label: 'My Overtime Requests',
      path: '/worker/overtime',
      icon: AccessTimeIcon,
      capability: 'OVERTIME_REQUEST:CREATE'
    }
  ],
  SUPERVISOR: [
    // ... existing items
    {
      label: 'Approve Overtime',
      path: '/supervisor/overtime-approval',
      icon: ApprovalIcon,
      capability: 'OVERTIME_REQUEST:APPROVE',
      badge: 'pendingOvertimeCount' // Show count
    }
  ]
};
```

**Verification**:
1. Worker submits OT request for 3 hours on Project A
2. Supervisor sees notification: "1 pending overtime request"
3. Supervisor opens approval page → sees request with reason
4. Clicks approve → status changes to "APPROVED"
5. HR generates payroll → approved OT hours automatically included

**Effort**: 1 day  
**Priority**: MEDIUM (workflow improvement)

---

### 4.2 Material Requisition Workflow *(DEFERRED)*

**Decision**: Defer to post-pilot (Phase 5). Not a blocker for first 5 customers.

**Reason**: Pilots can use existing inventory management + manual communication for material requests. This feature adds complexity without being critical for validation.

---

### 4.3 Client Portal Enhancement

**Problem**: CLIENT_USER role exists but portal is minimal. No progress dashboard, no invoice access.

**Files to Modify**:
- `frontend/src/pages/dashboards/ClientDashboard.jsx`
- `frontend/src/modules/projects/ClientProjectView.jsx`

**Enhanced Client Dashboard**:
```javascript
// ClientDashboard.jsx
export function ClientDashboard() {
  const [projects, setProjects] = useState([]);
  const [invoices, setInvoices] = useState([]);
  
  return (
    <Grid container spacing={3}>
      {/* Project Progress Cards */}
      <Grid item xs={12} md={8}>
        <Card>
          <CardHeader title="My Projects" />
          <CardContent>
            {projects.map(project => (
              <Box key={project.id} mb={2}>
                <Typography variant="h6">{project.name}</Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={project.completionPercentage} 
                />
                <Typography variant="caption">
                  {project.completionPercentage}% Complete
                </Typography>
                <Chip 
                  label={project.status} 
                  color={project.status === 'ON_TRACK' ? 'success' : 'warning'}
                  size="small"
                />
              </Box>
            ))}
          </CardContent>
        </Card>
      </Grid>
      
      {/* Financial Summary */}
      <Grid item xs={12} md={4}>
        <Card>
          <CardHeader title="Financial Summary" />
          <CardContent>
            <Typography variant="h4" color="primary">
              ${totalInvoiced}
            </Typography>
            <Typography variant="caption">Total Invoiced</Typography>
            
            <Divider sx={{ my: 2 }} />
            
            <Typography variant="h4" color="success.main">
              ${totalPaid}
            </Typography>
            <Typography variant="caption">Total Paid</Typography>
            
            <Divider sx={{ my: 2 }} />
            
            <Typography variant="h4" color="error.main">
              ${totalOutstanding}
            </Typography>
            <Typography variant="caption">Outstanding Balance</Typography>
          </CardContent>
        </Card>
      </Grid>
      
      {/* Recent Site Photos */}
      <Grid item xs={12}>
        <Card>
          <CardHeader title="Recent Site Progress Photos" />
          <CardContent>
            <ImageList cols={4} rowHeight={164}>
              {recentPhotos.map(photo => (
                <ImageListItem key={photo.id}>
                  <img src={photo.url} alt={photo.description} />
                  <ImageListItemBar
                    title={photo.project}
                    subtitle={formatDate(photo.uploadedAt)}
                  />
                </ImageListItem>
              ))}
            </ImageList>
          </CardContent>
        </Card>
      </Grid>
      
      {/* Upcoming Milestones */}
      <Grid item xs={12}>
        <Card>
          <CardHeader title="Upcoming Milestones" />
          <CardContent>
            <Timeline>
              {upcomingMilestones.map(milestone => (
                <TimelineItem key={milestone.id}>
                  <TimelineSeparator>
                    <TimelineDot color={milestone.isOnTrack ? 'primary' : 'error'} />
                    <TimelineConnector />
                  </TimelineSeparator>
                  <TimelineContent>
                    <Typography variant="h6">{milestone.name}</Typography>
                    <Typography variant="caption">
                      Due: {formatDate(milestone.dueDate)}
                    </Typography>
                  </TimelineContent>
                </TimelineItem>
              ))}
            </Timeline>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}
```

**Invoice Download**:
```javascript
// Client can download invoices as PDF
<Button
  startIcon={<DownloadIcon />}
  onClick={() => downloadInvoice(invoice.id)}
>
  Download Invoice #{invoice.number}
</Button>
```

**Change Request Form**:
```javascript
// ClientProjectView.jsx
<Dialog open={showChangeRequest}>
  <DialogTitle>Submit Change Request</DialogTitle>
  <DialogContent>
    <TextField
      label="Description"
      multiline
      rows={4}
      fullWidth
      required
    />
    <Select label="Priority">
      <MenuItem value="LOW">Low</MenuItem>
      <MenuItem value="MEDIUM">Medium</MenuItem>
      <MenuItem value="HIGH">High</MenuItem>
    </Select>
    <input type="file" multiple accept=".pdf,.jpg,.png" />
  </DialogContent>
  <DialogActions>
    <Button onClick={handleSubmitChangeRequest}>Submit</Button>
  </DialogActions>
</Dialog>
```

**Verification**:
- Client logs in → sees 3 projects with progress bars (65%, 80%, 100%)
- Clicks project → views milestone timeline + Gantt chart
- Clicks "Invoices" tab → sees 5 invoices, 3 paid, 2 outstanding
- Downloads invoice PDF → opens in browser
- Submits change request → PM receives notification

**Effort**: 2 days  
**Priority**: MEDIUM (client satisfaction)

---

### 4.4 Production Deployment Checklist

**Environment Setup**:

1. **AWS Infrastructure** (Singapore Region: ap-southeast-1)
   - RDS MySQL 8.0: db.t3.medium (2 vCPU, 4GB RAM)
   - ElastiCache Redis: cache.t3.micro (2 nodes for HA)
   - EC2 for backend: t3.medium (2 vCPU, 4GB RAM) with auto-scaling
   - CloudFront CDN for frontend
   - S3 bucket: `buildflow-documents-prod`
   - Application Load Balancer with SSL (ACM certificate)

2. **Database Migration**
   ```bash
   # Run all Flyway migrations on production RDS
   mvn flyway:migrate -Dflyway.url=jdbc:mysql://prod-rds.xxx.rds.amazonaws.com:3306/buildflow
   ```

3. **Environment Variables** (Secrets Manager)
   ```properties
   SPRING_DATASOURCE_URL=jdbc:mysql://prod-rds.xxx.rds.amazonaws.com:3306/buildflow
   SPRING_REDIS_HOST=prod-redis.xxx.cache.amazonaws.com
   JWT_SECRET=<256-bit-secret-from-secrets-manager>
   AWS_S3_BUCKET=buildflow-documents-prod
   SENDGRID_API_KEY=<sendgrid-key>
   ```

4. **SSL Certificate**
   - Domain: `app.buildflow.com.sg`
   - Certificate: AWS Certificate Manager (free)
   - Force HTTPS redirect in NGINX/ALB

5. **Monitoring & Alerting**
   - CloudWatch alarms:
     - CPU > 80% for 5 minutes
     - Memory > 85% for 5 minutes
     - HTTP 5xx errors > 10/minute
     - RDS storage < 10GB remaining
   - PagerDuty integration for P1/P2 incidents
   - Grafana dashboard: `/actuator/prometheus` metrics

6. **Backup Strategy**
   - RDS automated daily snapshots (7-day retention)
   - S3 bucket versioning enabled
   - Redis AOF persistence enabled

7. **Security Hardening**
   - WAF rules: Block SQL injection, XSS patterns
   - Rate limiting: 100 req/min per IP (global), 1000 req/min per tenant
   - Security groups: Allow only ALB → EC2, EC2 → RDS
   - Secrets rotation: JWT secret rotates every 90 days

8. **Demo Tenant Setup**
   ```sql
   -- Create demo organization
   INSERT INTO organizations (id, name, country_code, subscription_plan, subscription_status)
   VALUES (UUID(), 'Demo Construction Pte Ltd', 'SGP', 'GROWTH', 'TRIAL');
   
   -- Seed 1 project, 10 workers, 30 days attendance
   -- Use seeding script: backend/scripts/seed-demo-data.sql
   ```

9. **Onboarding Documentation**
   - Quickstart Guide (5 pages PDF):
     - Page 1: Login & navigation
     - Page 2: Creating workers & projects
     - Page 3: GPS attendance check-in
     - Page 4: Running payroll
     - Page 5: Generating reports
   - Video tutorials (3-5 minutes each):
     - "How to check in with GPS"
     - "How to approve overtime requests"
     - "How to process monthly payroll"

10. **Support Infrastructure**
    - Email: `support@buildflow.com.sg`
    - SLA: 24-hour response for pilot customers
    - Ticket system: Zendesk or simple email → Notion
    - Weekly check-in calls with each pilot customer

**Pre-Launch Checklist**:
```
□ All Phase 1-3 features tested in staging
□ Load test: 100 concurrent users, 1000 req/sec
□ Security audit: OWASP Top 10 checks
□ Mobile browser testing: Chrome/Safari on iOS/Android
□ Data migration script tested (if converting existing customer)
□ Rollback plan documented
□ Customer onboarding materials finalized
□ Team trained on support procedures
□ Monitoring dashboards operational
□ Backup restoration tested
```

**Effort**: 3-4 days  
**Priority**: CRITICAL (launch blocker)

---

## Implementation Timeline

```
Week 1-2: Backend Security & Compliance
├── Days 1-2: JWT token security + Geofencing service
├── Days 3-5: Malaysia payroll calculations + testing
└── Days 6-8: Worker entity updates + compliance fields

Week 3-4: Frontend Mobile & Offline
├── Days 9-10: Vite PWA plugin + service worker
├── Days 11-13: IndexedDB offline sync + testing
├── Days 14-15: GPS attendance capture UI
└── Days 16-17: i18n setup + Bahasa Malaysia translations

Week 5: Document Vault & Alerts
├── Days 18-19: Document expiry scheduler + notifications
└── Days 20-21: S3 cloud storage integration

Week 6-7: Integration & Deployment
├── Days 22-23: Overtime request UI (frontend)
├── Days 24-26: Client portal enhancement
├── Days 27-30: Production deployment + demo setup
└── Days 31-32: Customer onboarding docs + training

Buffer: Days 33-37 (contingency for blockers)
```

**Parallel Execution** (2 developers):
- Developer A: Phase 1 (Backend) → Phase 3 (Backend)
- Developer B: Phase 2 (Frontend) → Phase 4 (Frontend + Deployment)
- **Timeline**: 25-30 days

---

## Risk Management

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| GPS inaccurate on construction sites | High | Medium | Allow 100m radius tolerance, non-blocking validation |
| Malaysia EPF rate changes | Medium | Low | Use configurable rate tables, document update process |
| S3 upload failures | High | Low | Implement retry logic with exponential backoff |
| Offline sync conflicts | Medium | Medium | Server timestamp wins, log conflicts for manual review |
| Token refresh race conditions | Medium | Low | Use mutex lock in refresh interceptor |
| Customer rejects GPS tracking | High | Low | Emphasize fraud prevention in onboarding, make opt-in |
| Browser doesn't support geolocation | Medium | Low | Fallback to manual entry with warning |

---

## Success Metrics (Post-Launch)

**Technical KPIs**:
- Uptime: >99.5% (max 3.6 hours downtime/month)
- API response time: p95 <500ms, p99 <1000ms
- GPS check-in success rate: >95%
- Offline sync success rate: >98%
- JWT refresh success rate: >99.9%

**Business KPIs**:
- 5 pilot customers onboarded within 60 days
- Customer satisfaction: NPS >40
- Attendance fraud reduction: >60% (vs manual logbooks)
- Payroll processing time: <2 hours (vs 2 days manual)
- Document expiry compliance: 100% (zero expired permits on-site)

---

## Post-Pilot Roadmap (Phase 5+)

**Deferred Features** (3-6 months post-pilot):
1. Material requisition workflow (Supervisor → PM approval)
2. Subcontractor portal frontend (bid management, contracts)
3. WhatsApp Business API integration (notifications)
4. 2FA (Two-Factor Authentication)
5. Biometric device integration (fingerprint scanners)
6. Mapbox site boundary visualization
7. Advanced reporting (Power BI integration)
8. Multi-currency support (beyond SGD/MYR)
9. API marketplace (allow third-party integrations)
10. Safety incident reporting module

**AI Features** (6-18 months, >100 customers):
- Attendance anomaly detection (Phase 1 AI)
- Budget variance prediction
- Document OCR auto-fill
- AI assistant (conversational queries)
- Worker absenteeism prediction
- Subcontractor performance scoring

---

## Questions for Product Owner

1. **Geofence Radius**: Should it be configurable per-project or org-wide default?
   - **Recommendation**: Per-project with 100m org default

2. **Malaysia EPF Rates**: Hardcode initial rates or integrate EPF API immediately?
   - **Recommendation**: Hardcode for pilot, API integration in Phase 5

3. **Offline Sync Conflicts**: Server timestamp wins or manual review queue?
   - **Recommendation**: Auto-resolve with server timestamp, log for audit

4. **Client Portal Access**: Should clients pay separately or included in subscription?
   - **Recommendation**: Included in Growth/Enterprise plans, adds value

5. **Document Storage**: AWS S3 or Cloudflare R2?
   - **Recommendation**: Start with S3 (battle-tested), migrate to R2 if cost becomes issue

---

## Developer Setup Instructions

**Backend**:
```bash
cd backend
# Set local environment variables
export JWT_SECRET=<local-dev-secret-256-bit>
export SPRING_PROFILES_ACTIVE=development

# Run migrations
mvn flyway:migrate

# Start backend
mvn spring-boot:run
```

**Frontend**:
```bash
cd frontend
npm install

# Start dev server (PWA disabled in dev)
npm run dev

# Build for production (enables PWA)
npm run build
npm run preview
```

**Testing GPS Locally**:
- Chrome DevTools → Sensors → Override geolocation
- Set coordinates to Singapore site: 1.3521, 103.8198

---

## Conclusion

This plan delivers **14 critical features** across security, compliance, and mobile capabilities to enable BuildFlow's first 5 pilot customers in Singapore. The implementation is structured for **6-7 weeks single developer** or **4-5 weeks with 2 developers in parallel**.

**Next Immediate Actions**:
1. Create feature branch: `git checkout -b feature/v2-architecture-upgrade`
2. Start Phase 1.1: JWT token expiry reduction (2 hours)
3. Set up staging AWS environment (1 day)
4. Install frontend dependencies: PWA plugin, i18next, idb (30 minutes)

**Key Decisions Made**:
- JWT access tokens: 15 minutes (security hardening)
- Geofence validation: Non-blocking warnings (avoid false positives)
- Offline strategy: IndexedDB + sync queue (construction site reliability)
- Cloud storage: AWS S3 (industry standard, migrate to R2 if needed)
- Malaysia compliance: Separate service class (cleaner than conditional logic)

**Pilot Success Criteria**:
- ✅ GPS attendance reduces fraud by >60%
- ✅ Workers can check in offline at site
- ✅ Malaysia organizations get accurate EPF/SOCSO calculations
- ✅ HR receives expiry alerts 60/30/7 days before permit expires
- ✅ System uptime >99.5% over 3 months

---

**Document Owner**: BuildFlow Engineering Team  
**Last Updated**: March 9, 2026  
**Next Review**: Weekly during implementation

---

*For questions or clarifications, contact the Product/Engineering team.*

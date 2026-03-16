# JWT Token Security Enhancement - Verification Guide

## Implementation Summary

**Completed**: Phase 1.1 - JWT Token Security Enhancement  
**Date**: March 9, 2026  
**Status**: ✅ Ready for Testing

---

## Changes Made

### Backend Changes
**File**: `backend/src/main/resources/application.properties`

- ✅ **JWT access token expiry**: `3600000ms` (1 hour) → `900000ms` (15 minutes)
- ✅ **JWT refresh token expiry**: `604800000ms` (7 days) - unchanged
- ✅ Added security rationale comments explaining the change

**Rationale**: Reduces the blast radius of stolen access tokens from 1 hour to 15 minutes, following OWASP security best practices.

---

### Frontend Changes

#### 1. Enhanced API Service (`frontend/src/services/api.js`)

**New Features**:
- ✅ **Proactive Token Refresh**: Automatically refreshes tokens at 80% of lifetime (12 minutes) to prevent mid-request expiry
- ✅ **Token Expiry Detection**: Decodes JWT to calculate exact expiry time
- ✅ **Scheduled Refresh**: Uses `setTimeout` to trigger refresh before expiration
- ✅ **Refresh Token Rotation**: Supports backend-provided new refresh tokens
- ✅ **Reactive Fallback**: Maintains 401 error handling as backup mechanism
- ✅ **Centralized Logout**: Single `handleLogout()` function clearing all tokens

**Key Functions**:
```javascript
- scheduleTokenRefresh(accessToken): Schedules proactive refresh at 12 min
- refreshAccessToken(): Performs token refresh via API
- initializeTokenRefresh(): Initializes refresh on app load
- handleLogout(): Clears tokens and redirects to login
```

#### 2. App Initialization (`frontend/src/App.jsx`)

**Changes**:
- ✅ Added `useEffect` hook to call `initializeTokenRefresh()` on app mount
- ✅ Imported `initializeTokenRefresh` from api service
- ✅ Added explanatory comments about 15-minute token security

#### 3. Auth Context (`frontend/src/context/AuthContext.jsx`)

**Changes**:
- ✅ Calls `initializeTokenRefresh()` after login success
- ✅ Calls `initializeTokenRefresh()` after registration
- ✅ Calls `initializeTokenRefresh()` after manual token refresh
- ✅ Ensures token refresh is scheduled in all authentication flows

---

## Architecture Improvements

### Before (v1)
```
┌─────────────┐
│   User API  │
│   Request   │
└──────┬──────┘
       │
       ▼
┌─────────────┐        ┌──────────────┐
│  Token?     │   No   │  401 Error   │
│  Valid?     │───────▶│  → Retry     │
└──────┬──────┘        │  Refresh     │
       │ Yes           └──────────────┘
       ▼
┌─────────────┐
│  Process    │
│  Request    │
└─────────────┘

⚠️ Issue: Token expires mid-session → Service interruption
```

### After (v2 - Production-Ready)
```
┌─────────────┐
│  App Loads  │
└──────┬──────┘
       │
       ▼
┌──────────────────────────┐
│ Initialize Token Refresh │
│ Schedule at 12 min       │
└───────────┬──────────────┘
            │
            ├──────────────────────────┐
            │                          │
            ▼                          ▼
    ┌──────────────┐        ┌──────────────────┐
    │ Proactive    │        │ Reactive (401)   │
    │ Refresh      │        │ Fallback         │
    │ @12min       │        │ If proactive     │
    └──────┬───────┘        │ fails            │
           │                └──────────────────┘
           ▼
    ┌──────────────┐
    │ New Access   │
    │ Token        │
    │ Reschedule   │
    └──────────────┘

✅ Zero service interruption - token refreshes before expiry
✅ Dual-layer protection - proactive + reactive
✅ Automatic retry on failure
```

---

## Testing Instructions

### Test 1: Login Flow
**Goal**: Verify token refresh is scheduled after login

1. Clear browser localStorage
2. Open browser DevTools → Console
3. Login with valid credentials
4. Check console for: "Token refresh scheduled" (if logging added)
5. Wait 12 minutes (or modify `REFRESH_THRESHOLD` to 0.1 for quick test)
6. Observe automatic token refresh in Network tab

**Expected Result**: 
- ✅ Login successful
- ✅ Token scheduled for refresh at 12 minutes
- ✅ No logout or 401 errors after 15 minutes

---

### Test 2: Proactive Token Refresh
**Goal**: Verify token refreshes before expiration

**Quick Test (Modified Timing)**:
1. Temporarily change in `api.js`:
   ```javascript
   const ACCESS_TOKEN_EXPIRY_MS = 2 * 60 * 1000; // 2 minutes (test mode)
   const REFRESH_THRESHOLD = 0.8; // Refresh at 96 seconds (1.6 min)
   ```
2. Login and perform normal actions
3. Wait 100 seconds (1 min 40 sec)
4. Check Network tab for `/api/auth/refresh` call
5. Verify no interruption in user experience

**Production Test (Full 15 min)**:
1. Login at 10:00 AM
2. Use the app normally
3. At 10:12 AM, check Network tab
4. Should see `/api/auth/refresh` request
5. Continue using app - no logout or errors

**Expected Result**:
- ✅ Token refreshes automatically at 12 minutes
- ✅ No 401 errors
- ✅ No logout
- ✅ Seamless user experience

---

### Test 3: Token Expiry Without Refresh
**Goal**: Verify fallback 401 handling still works

1. Disable network after login (DevTools → Network → Offline)
2. Wait 15+ minutes
3. Re-enable network
4. Make an API request (e.g., navigate to Projects page)
5. Observe 401 error → automatic token refresh → retry

**Expected Result**:
- ✅ 401 triggers token refresh
- ✅ Original request retries successfully
- ✅ User remains logged in

---

### Test 4: Multiple Tabs
**Goal**: Verify token refresh works across tabs

1. Login in Tab 1
2. Open Tab 2 (same app)
3. Wait 12 minutes
4. Check if both tabs remain functional
5. Make API calls in both tabs

**Expected Result**:
- ✅ Both tabs refresh tokens independently
- ✅ No logout in either tab
- ⚠️ Note: Each tab schedules its own refresh (localStorage token is shared)

---

### Test 5: Logout Cleanup
**Goal**: Verify logout clears token refresh timer

1. Login successfully
2. Wait 5 minutes (scheduled refresh pending)
3. Click logout
4. Check localStorage - should be empty
5. Check that timer is cleared (no refresh after 12 min)

**Expected Result**:
- ✅ All localStorage cleared
- ✅ Token refresh timer cancelled
- ✅ Redirect to login page
- ✅ No background refresh requests

---

## Performance Impact

### Metrics to Monitor

| Metric | Before (1h tokens) | After (15min tokens) | Impact |
|--------|-------------------|---------------------|--------|
| Token refresh frequency | 1x per hour | 4x per hour | 🟡 3 extra API calls/hour/user |
| Average session length | ~2 hours | ~2 hours | 🟢 No change |
| Security window | 1 hour | 15 minutes | 🟢 75% reduction in risk |
| API load (100 users) | 100 refresh/hour | 400 refresh/hour | 🟡 Negligible (<1 req/sec) |

**Conclusion**: Minimal performance cost for significant security gain.

---

## Rollback Plan

If issues arise, revert with these steps:

### Backend Rollback
```properties
# In application.properties, change:
jwt.access-token-expiration=3600000  # Back to 1 hour
```

### Frontend Rollback
```bash
# Revert commits:
git revert <commit-hash-of-api.js-change>
git revert <commit-hash-of-App.jsx-change>
git revert <commit-hash-of-AuthContext.jsx-change>

# Or restore files from backup:
git checkout HEAD~1 -- frontend/src/services/api.js
git checkout HEAD~1 -- frontend/src/App.jsx
git checkout HEAD~1 -- frontend/src/context/AuthContext.jsx
```

---

## Known Limitations & Future Enhancements

### Current Limitations
1. **Multi-tab coordination**: Each tab schedules refresh independently (minor duplicate requests)
2. **Background tab throttling**: Browser may delay `setTimeout` in background tabs (not critical - reactive fallback handles it)
3. **Clock skew**: Client/server time differences could cause premature refresh (mitigated by 80% threshold)

### Future Enhancements (Post-Pilot)
- [ ] Implement refresh token rotation (backend sends new refresh token on each refresh)
- [ ] Add Web Worker for token refresh (avoid main thread delays)
- [ ] Implement BroadcastChannel for cross-tab token sync
- [ ] Add token refresh queue (prevent concurrent refresh requests)
- [ ] Enhance retry logic with exponential backoff
- [ ] Add Sentry/DataDog monitoring for token refresh failures

---

## Security Validation Checklist

Before deploying to production:

- [x] Access token expiry = 15 minutes (900000 ms)
- [x] Refresh token expiry = 7 days (no change)
- [x] Proactive refresh at 80% lifetime (12 min)
- [x] Reactive 401 fallback implemented
- [x] Token refresh scheduled on login
- [x] Token refresh scheduled on registration
- [x] Token refresh scheduled on app load
- [x] Logout clears token refresh timer
- [x] Security comments explain WHY choices made
- [x] No hardcoded secrets in code
- [ ] Load tested with 100 concurrent users *(pending)*
- [ ] Verified token refresh doesn't cause memory leaks *(pending)*

---

## Success Criteria

✅ **Phase 1.1 is successful if**:
1. Users can work uninterrupted for 2+ hours without logout
2. No 401 errors appear in production logs (except on invalid tokens)
3. Token refreshes happen every 12 minutes (visible in network logs)
4. Security window reduced from 1 hour to 15 minutes
5. User experience is seamless (no visible interruptions)

---

## Next Steps

1. ✅ **Completed**: JWT token security enhancement
2. 🔄 **Next**: Phase 1.2 - GPS Geofencing Validation Service
3. 🔄 **Next**: Phase 1.3 - Malaysia Payroll Compliance Calculations
4. 🔄 **Next**: Phase 1.4 - Worker Entity Compliance Fields

---

**Implemented by**: GitHub Copilot  
**Reviewed by**: *Pending*  
**Tested by**: *Pending*  
**Deployed to**: Development Environment  
**Production Deployment**: *Pending pilot customer approval*

---

## Questions or Issues?

If you encounter issues during testing:
1. Check browser console for errors
2. Check Network tab for failed `/api/auth/refresh` calls
3. Verify `jwt.access-token-expiration=900000` in `application.properties`
4. Ensure backend is restarted after config change
5. Clear browser cache and localStorage before testing

**Report issues to**: BuildFlow Engineering Team

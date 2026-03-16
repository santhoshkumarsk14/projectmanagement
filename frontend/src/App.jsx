import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { useCapability } from './context/CapabilityContext';
import { isRouteAllowedForUser } from './config/roleConfig';
import LoadingSpinner from './components/ui/LoadingSpinner';
import ErrorBoundary from './components/ErrorBoundary';
import { initializeTokenRefresh } from './services/api';

// Layouts
import DashboardLayout from './layouts/DashboardLayout';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ActivationPage from './pages/auth/ActivationPage';

// ──────────────────── Role-Specific Dashboards ────────────────────
const SuperAdminDashboard = lazy(() => import('./pages/dashboards/SuperAdminDashboard'));
const OwnerDashboard = lazy(() => import('./pages/dashboards/OwnerDashboard'));
const AdminDashboard = lazy(() => import('./pages/dashboards/AdminDashboard'));
const ManagerDashboard = lazy(() => import('./pages/dashboards/ManagerDashboard'));
const SiteManagerDashboard = lazy(() => import('./pages/dashboards/SiteManagerDashboard'));
const AccountsDashboard = lazy(() => import('./pages/dashboards/AccountsDashboard'));
const HRDashboard = lazy(() => import('./pages/dashboards/HRDashboard'));
const EmployeeDashboard = lazy(() => import('./pages/dashboards/EmployeeDashboard'));
const WorkerDashboard = lazy(() => import('./pages/dashboards/WorkerDashboard'));
const ClientDashboard = lazy(() => import('./pages/dashboards/ClientDashboard'));

// ──────────────────── Owner (ORGANIZATION_OWNER) ────────────────────
const OwnerProjectsPage = lazy(() => import('./pages/tenant/owner/OwnerProjectsPage'));
const OwnerProjectDetailsPage = lazy(() => import('./pages/tenant/owner/OwnerProjectDetailsPage'));
const OwnerInvoicesPage = lazy(() => import('./pages/tenant/owner/OwnerInvoicesPage'));
const OwnerReportsPage = lazy(() => import('./pages/tenant/owner/OwnerReportsPage'));

// ──────────────────── Admin (ORG_ADMIN) ────────────────────
const AdminProjectsPage = lazy(() => import('./pages/tenant/admin/AdminProjectsPage'));
const AdminProjectDetailsPage = lazy(() => import('./pages/tenant/admin/AdminProjectDetailsPage'));
const AdminWorkersPage = lazy(() => import('./pages/tenant/admin/AdminWorkersPage'));
const AdminWorkerProfilePage = lazy(() => import('./pages/tenant/admin/AdminWorkerProfilePage'));
const AdminWorkerFormPage = lazy(() => import('./pages/tenant/admin/AdminWorkerFormPage'));
const AdminClientsPage = lazy(() => import('./pages/tenant/admin/AdminClientsPage'));
const AdminContractsPage = lazy(() => import('./pages/tenant/admin/AdminContractsPage'));
const AdminAttendancePage = lazy(() => import('./pages/tenant/admin/AdminAttendancePage'));
const AdminInvoicesPage = lazy(() => import('./pages/tenant/admin/AdminInvoicesPage'));
const AdminSubcontractorsPage = lazy(() => import('./pages/tenant/admin/AdminSubcontractorsPage'));
const AdminInventoryPage = lazy(() => import('./pages/tenant/admin/AdminInventoryPage'));
const AdminReportsPage = lazy(() => import('./pages/tenant/admin/AdminReportsPage'));

// ──────────────────── Manager (PROJECT_MANAGER) ────────────────────
const ManagerProjectsPage = lazy(() => import('./pages/tenant/manager/ManagerProjectsPage'));
const ManagerProjectDetailsPage = lazy(() => import('./pages/tenant/manager/ManagerProjectDetailsPage'));
const ManagerWorkersPage = lazy(() => import('./pages/tenant/manager/ManagerWorkersPage'));
const ManagerClientsPage = lazy(() => import('./pages/tenant/manager/ManagerClientsPage'));
const ManagerContractsPage = lazy(() => import('./pages/tenant/manager/ManagerContractsPage'));
const ManagerAttendancePage = lazy(() => import('./pages/tenant/manager/ManagerAttendancePage'));
const ManagerSubcontractorsPage = lazy(() => import('./pages/tenant/manager/ManagerSubcontractorsPage'));

// ──────────────────── Supervisor (SITE_SUPERVISOR) ────────────────────
const SupervisorAttendancePage = lazy(() => import('./pages/tenant/supervisor/SupervisorAttendancePage'));
const SupervisorDailyLogsPage = lazy(() => import('./pages/tenant/supervisor/SupervisorDailyLogsPage'));

// ──────────────────── HR (HR_MANAGER) ────────────────────
const HRWorkersPage = lazy(() => import('./pages/tenant/hr/HRWorkersPage'));
const HRWorkerProfilePage = lazy(() => import('./pages/tenant/hr/HRWorkerProfilePage'));
const HRWorkerFormPage = lazy(() => import('./pages/tenant/hr/HRWorkerFormPage'));
const HRAttendancePage = lazy(() => import('./pages/tenant/hr/HRAttendancePage'));

// ──────────────────── Accountant ────────────────────
const AccountantInvoicesPage = lazy(() => import('./pages/tenant/accountant/AccountantInvoicesPage'));
const AccountantProjectsPage = lazy(() => import('./pages/tenant/accountant/AccountantProjectsPage'));
const AccountantReportsPage = lazy(() => import('./pages/tenant/accountant/AccountantReportsPage'));

// ──────────────────── Supervisor ────────────────────
const SupervisorProjectPage = lazy(() => import('./pages/tenant/supervisor/SupervisorProjectPage'));

// ──────────────────── Worker ────────────────────
const WorkerAttendancePage = lazy(() => import('./pages/worker/WorkerAttendancePage'));

// ──────────────────── Platform / SUPER_ADMIN ────────────────────
const TenantsPage = lazy(() => import('./pages/admin/TenantsPage'));
const UsersPage = lazy(() => import('./pages/admin/UsersPage'));
const BillingPlansPage = lazy(() => import('./pages/admin/BillingPlansPage'));

// ──────────────────── Shared ────────────────────
const SettingsPage = lazy(() => import('./pages/settings/SettingsPage'));
const CompanyManagementPage = lazy(() => import('./pages/tenant/admin/CompanyManagementPage'));

// ──────────────────── Budget Workflow ────────────────────
const BudgetRequestPage = lazy(() => import('./pages/tenant/manager/BudgetRequestPage'));
const BudgetApprovalsPage = lazy(() => import('./pages/tenant/owner/BudgetApprovalsPage'));
const AccountantBudgetTasksPage = lazy(() => import('./pages/tenant/accountant/AccountantBudgetTasksPage'));

// ──────────────────── Self-Service ────────────────────
const MyPayslipPage = lazy(() => import('./pages/shared/MyPayslipPage'));

// ──────────────────── Task System ────────────────────
const ManagerTaskPage = lazy(() => import('./pages/tenant/manager/ManagerTaskPage'));
const SupervisorTaskPage = lazy(() => import('./pages/tenant/supervisor/SupervisorTaskPage'));
const WorkerTaskPage = lazy(() => import('./pages/tenant/worker/WorkerTaskPage'));

// ──────────────────── HR ────────────────────
const SalaryManagementPage = lazy(() => import('./pages/tenant/hr/SalaryManagementPage'));

// ──────────────────── Client Pages ────────────────────
const ClientInvoicesPage = lazy(() => import('./pages/client/ClientInvoicesPage'));
const ClientMilestonesPage = lazy(() => import('./pages/client/ClientMilestonesPage'));

// ──────────────────── Daily Logs ────────────────────
const AdminDailyLogsPage = lazy(() => import('./pages/tenant/admin/AdminDailyLogsPage'));
const ManagerDailyLogsPage = lazy(() => import('./pages/tenant/manager/ManagerDailyLogsPage'));
const SupervisorInventoryPage = lazy(() => import('./pages/tenant/supervisor/SupervisorInventoryPage'));

// Protected Route Component
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const { hasCapability } = useCapability();
  const location = useLocation();

  // While auth is initializing (app boot), show spinner
  if (loading) return <LoadingSpinner fullScreen />;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isRouteAllowedForUser(hasCapability, location.pathname)) {
    // Capability-based redirect to proper dashboard
    if (hasCapability('TENANT_CREATE')) return <Navigate to="/platform/dashboard" replace />;
    if (hasCapability('PROJECT_APPROVE')) return <Navigate to="/app/owner/dashboard" replace />;
    if (hasCapability('USER_CREATE')) return <Navigate to="/app/admin/dashboard" replace />;
    if (hasCapability('WORKER_ASSIGN')) return <Navigate to="/app/manager/dashboard" replace />;
    if (hasCapability('DAILY_LOG_UPLOAD')) return <Navigate to="/app/supervisor/dashboard" replace />;
    if (hasCapability('BUDGET_DISBURSE')) return <Navigate to="/app/accountant/dashboard" replace />;
    if (hasCapability('WORKER_PROFILE_CREATE')) return <Navigate to="/app/hr/dashboard" replace />;
    if (hasCapability('TASK_UPDATE_PROGRESS') && !hasCapability('PROJECT_VIEW_OPERATIONAL')) return <Navigate to="/worker/dashboard" replace />;
    if (hasCapability('PROJECT_VIEW_EXTERNAL')) return <Navigate to="/client/dashboard" replace />;

    // User is authenticated but route not allowed — go to their default dashboard
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Universal Dashboard Redirector - handles redirect from /dashboard to role-specific dashboard
const DashboardRedirect = () => {
  const { user, loading } = useAuth();
  const { hasCapability } = useCapability();

  if (loading) return <LoadingSpinner fullScreen />;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Determine redirect based on capabilities
  if (hasCapability('TENANT_CREATE')) return <Navigate to="/platform/dashboard" replace />;
  if (hasCapability('USER_CREATE')) return <Navigate to="/app/admin/dashboard" replace />;
  if (hasCapability('PROJECT_APPROVE')) return <Navigate to="/app/owner/dashboard" replace />;
  if (hasCapability('WORKER_ASSIGN')) return <Navigate to="/app/manager/dashboard" replace />;
  if (hasCapability('DAILY_LOG_UPLOAD')) return <Navigate to="/app/supervisor/dashboard" replace />;
  if (hasCapability('BUDGET_DISBURSE')) return <Navigate to="/app/accountant/dashboard" replace />;
  if (hasCapability('WORKER_PROFILE_CREATE')) return <Navigate to="/app/hr/dashboard" replace />;
  if (hasCapability('TASK_UPDATE_PROGRESS') && !hasCapability('PROJECT_VIEW_OPERATIONAL')) return <Navigate to="/worker/dashboard" replace />;
  if (hasCapability('PROJECT_VIEW_EXTERNAL')) return <Navigate to="/client/dashboard" replace />;

  // User is authenticated but no specific capability matched — default to employee dashboard
  return <Navigate to="/worker/dashboard" replace />;
};

// Redirect guard for public routes - sends authenticated users to dashboard
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner fullScreen />;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
};

function App() {
  // Initialize proactive token refresh on app mount
  // SECURITY: With 15-minute access tokens, we proactively refresh at 12 minutes
  // to prevent mid-request expiry. See api.js for implementation details.
  useEffect(() => {
    initializeTokenRefresh();
  }, []);

  return (
      <ErrorBoundary>
        <Suspense fallback={<LoadingSpinner fullScreen message="Loading application..." />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Navigate to="/login" />} />
            <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
            <Route path="/dashboard" element={<DashboardRedirect />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/activate-account" element={<ActivationPage />} />

            {/* ══════════ SUPER_ADMIN — Platform Routes ══════════ */}
            <Route path="/platform" element={<PrivateRoute><DashboardLayout /></PrivateRoute>}>
              <Route path="dashboard" element={<SuperAdminDashboard />} />
              <Route path="tenants" element={<TenantsPage />} />
              <Route path="billing" element={<BillingPlansPage />} />
            </Route>

            {/* ══════════ ORGANIZATION_OWNER Routes ══════════ */}
            <Route path="/app/owner" element={<PrivateRoute><DashboardLayout /></PrivateRoute>}>
              <Route path="dashboard" element={<OwnerDashboard />} />
              <Route path="projects" element={<OwnerProjectsPage />} />
              <Route path="projects/:id" element={<OwnerProjectDetailsPage />} />
              <Route path="invoices" element={<OwnerInvoicesPage />} />
              <Route path="budget-approvals" element={<BudgetApprovalsPage />} />
              <Route path="companies" element={<CompanyManagementPage />} />
              <Route path="reports" element={<OwnerReportsPage />} />
              <Route path="payslips" element={<MyPayslipPage />} />
            </Route>

            {/* ══════════ ORG_ADMIN Routes ══════════ */}
            <Route path="/app/admin" element={<PrivateRoute><DashboardLayout /></PrivateRoute>}>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="projects" element={<AdminProjectsPage />} />
              <Route path="projects/:id" element={<AdminProjectDetailsPage />} />
              <Route path="users" element={<UsersPage />} />
              <Route path="clients" element={<AdminClientsPage />} />
              <Route path="inventory" element={<AdminInventoryPage />} />
              <Route path="invoices" element={<AdminInvoicesPage />} />
              <Route path="attendance" element={<AdminAttendancePage />} />
              <Route path="daily-logs" element={<AdminDailyLogsPage />} />
              <Route path="reports" element={<AdminReportsPage />} />
              <Route path="companies" element={<CompanyManagementPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="payslips" element={<MyPayslipPage />} />
            </Route>

            {/* ══════════ PROJECT_MANAGER Routes ══════════ */}
            <Route path="/app/manager" element={<PrivateRoute><DashboardLayout /></PrivateRoute>}>
              <Route path="dashboard" element={<ManagerDashboard />} />
              <Route path="projects" element={<ManagerProjectsPage />} />
              <Route path="projects/:id" element={<ManagerProjectDetailsPage />} />
              <Route path="workers" element={<ManagerWorkersPage />} />
              <Route path="attendance" element={<ManagerAttendancePage />} />
              <Route path="clients" element={<ManagerClientsPage />} />
              <Route path="subcontractors" element={<ManagerSubcontractorsPage />} />
              <Route path="tasks" element={<ManagerTaskPage />} />
              <Route path="daily-logs" element={<ManagerDailyLogsPage />} />
              <Route path="budget-requests" element={<BudgetRequestPage />} />
              <Route path="payslips" element={<MyPayslipPage />} />
            </Route>

            {/* ══════════ SITE_SUPERVISOR Routes ══════════ */}
            <Route path="/app/supervisor" element={<PrivateRoute><DashboardLayout /></PrivateRoute>}>
              <Route path="dashboard" element={<SiteManagerDashboard />} />
              <Route path="attendance" element={<SupervisorAttendancePage />} />
              <Route path="tasks" element={<SupervisorTaskPage />} />
              <Route path="daily-logs" element={<SupervisorDailyLogsPage />} />
              <Route path="inventory" element={<SupervisorInventoryPage />} />
              <Route path="payslips" element={<MyPayslipPage />} />
            </Route>

            {/* ══════════ ACCOUNTANT Routes ══════════ */}
            <Route path="/app/accountant" element={<PrivateRoute><DashboardLayout /></PrivateRoute>}>
              <Route path="dashboard" element={<AccountsDashboard />} />
              <Route path="projects" element={<AccountantProjectsPage />} />
              <Route path="invoices" element={<AccountantInvoicesPage />} />
              <Route path="payroll" element={<AccountantReportsPage />} />
              <Route path="budget-tasks" element={<AccountantBudgetTasksPage />} />
              <Route path="reports" element={<AccountantReportsPage />} />
              <Route path="payslips" element={<MyPayslipPage />} />
            </Route>

            {/* ══════════ HR_MANAGER Routes ══════════ */}
            <Route path="/app/hr" element={<PrivateRoute><DashboardLayout /></PrivateRoute>}>
              <Route path="dashboard" element={<HRDashboard />} />
              <Route path="workers" element={<HRWorkersPage />} />
              <Route path="workers/:id" element={<HRWorkerProfilePage />} />
              <Route path="workers/new" element={<HRWorkerFormPage />} />
              <Route path="workers/edit/:id" element={<HRWorkerFormPage />} />
              <Route path="attendance" element={<HRAttendancePage />} />
              <Route path="salary" element={<SalaryManagementPage />} />
              <Route path="payslips" element={<MyPayslipPage />} />
            </Route>

            {/* ══════════ CLIENT_USER Routes ══════════ */}
            <Route path="/client" element={<PrivateRoute><DashboardLayout /></PrivateRoute>}>
              <Route path="dashboard" element={<ClientDashboard />} />
              <Route path="projects" element={<AdminProjectsPage config={{ canCreate: false, canEdit: false }} />} />
              <Route path="invoices" element={<ClientInvoicesPage />} />
              <Route path="milestones" element={<ClientMilestonesPage />} />
            </Route>

            {/* ══════════ WORKER Routes ══════════ */}
            <Route path="/worker" element={<PrivateRoute><DashboardLayout /></PrivateRoute>}>
              <Route path="dashboard" element={<WorkerDashboard />} />
              <Route path="attendance" element={<WorkerAttendancePage />} />
              <Route path="tasks" element={<WorkerTaskPage />} />
              <Route path="payslips" element={<MyPayslipPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/login" replace />} />

          </Routes>
        </Suspense>
      </ErrorBoundary>
  );
}

export default App;

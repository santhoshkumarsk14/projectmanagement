import { useAuth } from '../context/AuthContext';
import { getDashboardType } from '../config/roleConfig';
import { lazy, Suspense } from 'react';
import { Box, CircularProgress } from '@mui/material';

const AccountsDashboard = lazy(() => import('./dashboards/AccountsDashboard'));
const ManagerDashboard = lazy(() => import('./dashboards/ManagerDashboard'));
const HRDashboard = lazy(() => import('./dashboards/HRDashboard'));
const EmployeeDashboard = lazy(() => import('./dashboards/EmployeeDashboard'));
const SiteManagerDashboard = lazy(() => import('./dashboards/SiteManagerDashboard'));
const AdminDashboard = lazy(() => import('./dashboards/AdminDashboard'));
const OwnerDashboard = lazy(() => import('./dashboards/OwnerDashboard'));
const SuperAdminDashboard = lazy(() => import('./dashboards/SuperAdminDashboard'));

const DASHBOARD_MAP = {
    accounts: AccountsDashboard,
    manager: ManagerDashboard,
    hr: HRDashboard,
    employee: EmployeeDashboard,
    siteManager: SiteManagerDashboard,
    admin: AdminDashboard,
    owner: OwnerDashboard,
    client: EmployeeDashboard, // Client gets a simplified dashboard
    superAdmin: SuperAdminDashboard,
};

const Loader = () => (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight={400}>
        <CircularProgress size={36} />
    </Box>
);

export default function Dashboard() {
    const { user } = useAuth();
    const dashboardType = getDashboardType(user);
    const DashboardComponent = DASHBOARD_MAP[dashboardType] || AdminDashboard;

    return (
        <Suspense fallback={<Loader />}>
            <DashboardComponent />
        </Suspense>
    );
}


import { useAuth } from '../context/AuthContext';
import { useCapability } from '../context/CapabilityContext';
import { canPerform } from '../config/roleConfig';

/**
 * Hook for managing role-based UI capabilities
 */
export const usePermissions = () => {
    const { user } = useAuth();
    const { hasCapability } = useCapability();

    const checkPermission = (permission) => canPerform(hasCapability, permission);

    const isRole = (role) => {
        if (!user || !user.roles) return false;
        return user.roles.includes(role);
    };

    const isAdmin = isRole('ORG_ADMIN') || isRole('SUPER_ADMIN');
    const isManager = isRole('PROJECT_MANAGER');
    const isSupervisor = isRole('SITE_SUPERVISOR');
    const isAccountant = isRole('ACCOUNTANT');
    const isHR = isRole('HR_MANAGER');

    return {
        user,
        checkPermission,
        isRole,
        isAdmin,
        isManager,
        isSupervisor,
        isAccountant,
        isHR,
        // Common capability flags
        canManageProjects: isAdmin || isManager,
        canManageWorkers: isAdmin || isHR,
        canManageFinancials: isAdmin || isAccountant,
    };
};

export default usePermissions;

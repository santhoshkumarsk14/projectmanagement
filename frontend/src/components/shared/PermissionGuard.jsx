/**
 * PermissionGuard — wraps child elements and only renders them if the
 * current user is allowed to perform the given action.
 *
 * Usage:
 *   <PermissionGuard action="PROJECT_DELETE">
 *       <Button onClick={handleDelete}>Delete Project</Button>
 *   </PermissionGuard>
 */
// Removed AuthContext import
import { useCapability } from '../../context/CapabilityContext';
import { canPerform } from '../../config/roleConfig';

export default function PermissionGuard({ action, children, fallback = null }) {
    const { hasCapability } = useCapability();

    if (!canPerform(hasCapability, action)) {
        return fallback;
    }

    return children;
}

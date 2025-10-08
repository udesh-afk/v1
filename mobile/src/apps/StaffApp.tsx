/**
 * StaffApp - Entry point for the Staff mobile application
 *
 * Features:
 * - Supports all operational roles (Warden, Guard, Supervisors, Managers, Rector, Admin)
 * - Shows UnsupportedRoleScreen if student logs in
 * - Uses staff-specific auth store
 * - Routes to appropriate navigator based on role
 */

import { createAppShell } from './createAppShell';
import { useStaffAuthStore } from '../store/auth';
import { getStaffNavigatorForRole, STAFF_ROLES } from '../navigation/StaffNavigator';
import Constants from 'expo-constants';

const apiUrl = Constants.expoConfig?.extra?.apiBase ||
  Constants.expoConfig?.extra?.API_BASE ||
  process.env.API_BASE ||
  'http://localhost:8000/api/v1';

const StaffAppShell = createAppShell({
  allowedRoles: STAFF_ROLES,
  navigatorForRole: getStaffNavigatorForRole,
  variantName: 'staff',
  useAuthStore: useStaffAuthStore,
  apiUrl,
});

export default StaffAppShell;


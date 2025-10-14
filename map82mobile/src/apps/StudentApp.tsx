/**
 * StudentApp - Entry point for the Student mobile application
 *
 * Features:
 * - Limited to Student role only
 * - Shows UnsupportedRoleScreen if non-student logs in
 * - Uses student-specific auth store
 * - Separate from Staff App for security and simplicity
 */

import { createAppShell } from './createAppShell';
import { useStudentAuthStore } from '../store/auth';
import StudentNavigator from '../navigation/StudentNavigator';
import { getApiBaseUrl } from '../config/appConfig';

const STUDENT_ROLES = ['Student'];

const getNavigatorForRole = () => {
  // Student app only has one navigator
  return StudentNavigator;
};

const apiUrl = getApiBaseUrl();

const StudentAppShell = createAppShell({
  allowedRoles: STUDENT_ROLES,
  navigatorForRole: getNavigatorForRole,
  variantName: 'student',
  useAuthStore: useStudentAuthStore,
  apiUrl,
});

export default StudentAppShell;


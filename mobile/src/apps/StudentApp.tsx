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
import Constants from 'expo-constants';

const STUDENT_ROLES = ['Student'];

const getNavigatorForRole = () => {
  // Student app only has one navigator
  return StudentNavigator;
};

const apiUrl = Constants.expoConfig?.extra?.apiBase ||
  Constants.expoConfig?.extra?.API_BASE ||
  process.env.API_BASE ||
  'http://localhost:8000/api/v1';

const StudentAppShell = createAppShell({
  allowedRoles: STUDENT_ROLES,
  navigatorForRole: getNavigatorForRole,
  variantName: 'student',
  useAuthStore: useStudentAuthStore,
  apiUrl,
});

export default StudentAppShell;


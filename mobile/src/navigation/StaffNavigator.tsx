/**
 * StaffNavigator - Routing for all operational/staff roles
 *
 * Features:
 * - Maps each staff role to its appropriate navigator
 * - Supports: Warden, Guard, HK/RM Supervisors, Laundry Manager, Sports Manager,
 *   Campus Manager, Rector, Super Admin
 * - Used exclusively by the Staff App variant
 */

import React from 'react';
import WardenNavigator from './WardenNavigator';
import GuardNavigator from './GuardNavigator';
import SupervisorNavigator from './SupervisorNavigator';
import { LaundryNavigator } from './LaundryNavigator';
import { SportsNavigator } from './SportsNavigator';
import CampusManagerNavigator from './CampusManagerNavigator';
import RectorNavigator from './RectorNavigator';
import SuperAdminNavigator from './SuperAdminNavigator';

/**
 * Get the appropriate navigator component for a given staff role
 * @param role - The user's role
 * @returns React component for the role's navigator
 */
export const getStaffNavigatorForRole = (role: string): React.ComponentType<any> => {
  const normalizedRole = role.toLowerCase().replace(/\s+/g, '');

  switch (normalizedRole) {
    case 'warden':
      return WardenNavigator;

    case 'guard':
    case 'securityguard':
      return GuardNavigator;

    case 'hksupervisor':
    case 'rmsupervisor':
    case 'supervisor':
      return SupervisorNavigator;

    case 'laundrymanager':
      return LaundryNavigator;

    case 'sportsmanager':
      return SportsNavigator;

    case 'campusmanager':
      return CampusManagerNavigator;

    case 'rector':
      return RectorNavigator;

    case 'superadmin':
    case 'admin':
      return SuperAdminNavigator;

    default:
      // Fallback to warden navigator for unknown roles
      console.warn(`Unknown staff role: ${role}, defaulting to WardenNavigator`);
      return WardenNavigator;
  }
};

/**
 * List of all roles supported by the Staff App
 */
export const STAFF_ROLES = [
  'Warden',
  'Guard',
  'SecurityGuard',
  'HKSupervisor',
  'RMSupervisor',
  'Supervisor',
  'LaundryManager',
  'SportsManager',
  'CampusManager',
  'Rector',
  'SuperAdmin',
  'Admin',
];


/**
 * StaffApp Tests
 * 
 * Tests that the Staff App:
 * - Allows all operational roles (Warden, Guard, Supervisors, etc.)
 * - Shows UnsupportedRoleScreen for Student role
 * - Routes to appropriate navigator based on role
 */

import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import StaffApp from '../../src/apps/StaffApp';

// Mock dependencies
jest.mock('../../src/store/auth', () => ({
  useStaffAuthStore: jest.fn(),
}));

jest.mock('react-native-bootsplash', () => ({
  hide: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('../../src/utils/push', () => ({
  registerPush: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('@react-navigation/native', () => {
  const React = require('react');
  return {
    NavigationContainer: ({ children }: any) => React.createElement('View', {}, children),
  };
});

jest.mock('@react-navigation/native-stack', () => {
  const React = require('react');
  return {
    createNativeStackNavigator: () => ({
      Navigator: ({ children }: any) => React.createElement('View', {}, children),
      Screen: ({ children, component: Component }: any) => {
        if (Component) {
          return React.createElement(Component, {});
        }
        return children ? React.createElement('View', {}, children) : null;
      },
    }),
  };
});

jest.mock('../../src/navigation/StaffNavigator', () => ({
  getStaffNavigatorForRole: jest.fn((role: string) => {
    const React = require('react');
    return () => React.createElement('View', { testID: `${role.toLowerCase()}-navigator` });
  }),
  STAFF_ROLES: ['Warden', 'Guard', 'HKSupervisor', 'RMSupervisor', 'LaundryManager', 'SportsManager', 'CampusManager', 'Rector', 'SuperAdmin'],
}));

jest.mock('../../src/screens/Auth/LoginScreen', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: () => React.createElement('View', { testID: 'login-screen' }),
  };
});

jest.mock('../../src/screens/Auth/UnsupportedRoleScreen', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: ({ onLogout }: any) => React.createElement('View', {
      testID: 'unsupported-role-screen',
    }, React.createElement('Text', {}, 'Unsupported Role')),
  };
});

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    expoConfig: {
      extra: {
        apiBase: 'http://localhost:8000/api/v1',
      },
    },
  },
}));

const mockUseStaffAuthStore = require('../../src/store/auth').useStaffAuthStore;

describe('StaffApp', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render LoginScreen when not authenticated', async () => {
    mockUseStaffAuthStore.mockReturnValue({
      user: null,
      token: null,
      role: null,
      bootstrap: jest.fn().mockResolvedValue(undefined),
      logout: jest.fn(),
      isInitialized: true,
    });

    const { getByTestId } = render(<StaffApp />);
    
    await waitFor(() => {
      expect(getByTestId('login-screen')).toBeTruthy();
    });
  });

  it('should render appropriate navigator when authenticated as Warden', async () => {
    mockUseStaffAuthStore.mockReturnValue({
      user: { id: 1, email: 'warden@test.com', kind: 'Warden' },
      token: 'test-token',
      role: 'Warden',
      bootstrap: jest.fn().mockResolvedValue(undefined),
      logout: jest.fn(),
      isInitialized: true,
    });

    const { getByTestId } = render(<StaffApp />);
    
    await waitFor(() => {
      expect(getByTestId('warden-navigator')).toBeTruthy();
    });
  });

  it('should render appropriate navigator when authenticated as Guard', async () => {
    mockUseStaffAuthStore.mockReturnValue({
      user: { id: 2, email: 'guard@test.com', kind: 'Guard' },
      token: 'test-token',
      role: 'Guard',
      bootstrap: jest.fn().mockResolvedValue(undefined),
      logout: jest.fn(),
      isInitialized: true,
    });

    const { getByTestId } = render(<StaffApp />);
    
    await waitFor(() => {
      expect(getByTestId('guard-navigator')).toBeTruthy();
    });
  });

  it('should render UnsupportedRoleScreen when authenticated as Student', async () => {
    const mockLogout = jest.fn();
    mockUseStaffAuthStore.mockReturnValue({
      user: { id: 3, email: 'student@test.com', kind: 'Student' },
      token: 'test-token',
      role: 'Student',
      bootstrap: jest.fn().mockResolvedValue(undefined),
      logout: mockLogout,
      isInitialized: true,
    });

    const { getByTestId } = render(<StaffApp />);
    
    await waitFor(() => {
      expect(getByTestId('unsupported-role-screen')).toBeTruthy();
    });
  });

  it('should support LaundryManager role', async () => {
    mockUseStaffAuthStore.mockReturnValue({
      user: { id: 4, email: 'laundry@test.com', kind: 'LaundryManager' },
      token: 'test-token',
      role: 'LaundryManager',
      bootstrap: jest.fn().mockResolvedValue(undefined),
      logout: jest.fn(),
      isInitialized: true,
    });

    const { getByTestId } = render(<StaffApp />);
    
    await waitFor(() => {
      expect(getByTestId('laundrymanager-navigator')).toBeTruthy();
    });
  });

  it('should support Rector role', async () => {
    mockUseStaffAuthStore.mockReturnValue({
      user: { id: 5, email: 'rector@test.com', kind: 'Rector' },
      token: 'test-token',
      role: 'Rector',
      bootstrap: jest.fn().mockResolvedValue(undefined),
      logout: jest.fn(),
      isInitialized: true,
    });

    const { getByTestId } = render(<StaffApp />);
    
    await waitFor(() => {
      expect(getByTestId('rector-navigator')).toBeTruthy();
    });
  });

  it('should call bootstrap on mount', async () => {
    const mockBootstrap = jest.fn().mockResolvedValue(undefined);
    mockUseStaffAuthStore.mockReturnValue({
      user: null,
      token: null,
      role: null,
      bootstrap: mockBootstrap,
      logout: jest.fn(),
      isInitialized: true,
    });

    render(<StaffApp />);
    
    await waitFor(() => {
      expect(mockBootstrap).toHaveBeenCalled();
    });
  });
});


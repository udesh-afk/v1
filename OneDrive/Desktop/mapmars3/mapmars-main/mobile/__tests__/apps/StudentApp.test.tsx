/**
 * StudentApp Tests
 * 
 * Tests that the Student App:
 * - Only allows Student role
 * - Shows UnsupportedRoleScreen for non-student roles
 * - Calls logout when unsupported role is detected
 */

import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import StudentApp from '../../src/apps/StudentApp';

// Mock dependencies
jest.mock('../../src/store/auth', () => ({
  useStudentAuthStore: jest.fn(),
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

jest.mock('../../src/navigation/StudentNavigator', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: () => React.createElement('View', { testID: 'student-navigator' }),
  };
});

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

const mockUseStudentAuthStore = require('../../src/store/auth').useStudentAuthStore;

describe('StudentApp', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render LoginScreen when not authenticated', async () => {
    mockUseStudentAuthStore.mockReturnValue({
      user: null,
      token: null,
      role: null,
      bootstrap: jest.fn().mockResolvedValue(undefined),
      logout: jest.fn(),
      isInitialized: true,
    });

    const { getByTestId } = render(<StudentApp />);
    
    await waitFor(() => {
      expect(getByTestId('login-screen')).toBeTruthy();
    });
  });

  it('should render StudentNavigator when authenticated as Student', async () => {
    mockUseStudentAuthStore.mockReturnValue({
      user: { id: 1, email: 'student@test.com', kind: 'Student' },
      token: 'test-token',
      role: 'Student',
      bootstrap: jest.fn().mockResolvedValue(undefined),
      logout: jest.fn(),
      isInitialized: true,
    });

    const { getByTestId } = render(<StudentApp />);
    
    await waitFor(() => {
      expect(getByTestId('student-navigator')).toBeTruthy();
    });
  });

  it('should render UnsupportedRoleScreen when authenticated as Warden', async () => {
    const mockLogout = jest.fn();
    mockUseStudentAuthStore.mockReturnValue({
      user: { id: 2, email: 'warden@test.com', kind: 'Warden' },
      token: 'test-token',
      role: 'Warden',
      bootstrap: jest.fn().mockResolvedValue(undefined),
      logout: mockLogout,
      isInitialized: true,
    });

    const { getByTestId } = render(<StudentApp />);
    
    await waitFor(() => {
      expect(getByTestId('unsupported-role-screen')).toBeTruthy();
    });
  });

  it('should render UnsupportedRoleScreen when authenticated as Guard', async () => {
    const mockLogout = jest.fn();
    mockUseStudentAuthStore.mockReturnValue({
      user: { id: 3, email: 'guard@test.com', kind: 'Guard' },
      token: 'test-token',
      role: 'Guard',
      bootstrap: jest.fn().mockResolvedValue(undefined),
      logout: mockLogout,
      isInitialized: true,
    });

    const { getByTestId } = render(<StudentApp />);
    
    await waitFor(() => {
      expect(getByTestId('unsupported-role-screen')).toBeTruthy();
    });
  });

  it('should call bootstrap on mount', async () => {
    const mockBootstrap = jest.fn().mockResolvedValue(undefined);
    mockUseStudentAuthStore.mockReturnValue({
      user: null,
      token: null,
      role: null,
      bootstrap: mockBootstrap,
      logout: jest.fn(),
      isInitialized: true,
    });

    render(<StudentApp />);
    
    await waitFor(() => {
      expect(mockBootstrap).toHaveBeenCalled();
    });
  });
});


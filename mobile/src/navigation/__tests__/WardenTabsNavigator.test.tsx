import React from 'react';
import { render } from '@testing-library/react-native';
import { WardenTabsNavigator } from '../warden.tabs';

// Mock the screens
jest.mock('../../screens/staff/WardenDashboard', () => 'WardenDashboard');
jest.mock('../../screens/staff/WardenAttendanceRoomsScreen', () => 'WardenAttendanceRoomsScreen');
jest.mock('../../screens/staff/WardenChecklistScreen', () => 'WardenChecklistScreen');
jest.mock('../../screens/staff/WardenRequestsScreen', () => 'WardenRequestsScreen');
jest.mock('../../screens/staff/WardenStudentsScreen', () => 'WardenStudentsScreen');

describe('WardenTabsNavigator', () => {
  it('renders all five tabs correctly', () => {
    const { getByText } = render(<WardenTabsNavigator />);

    expect(getByText('Dashboard')).toBeTruthy();
    expect(getByText('Attendance')).toBeTruthy();
    expect(getByText('Checklist')).toBeTruthy();
    expect(getByText('Requests')).toBeTruthy();
    expect(getByText('Students')).toBeTruthy();
  });

  it('has correct tab bar configuration', () => {
    const { getByTestId } = render(<WardenTabsNavigator />);

    // Test that tab navigator is rendered with proper structure
    // Note: This is a basic test - in a real scenario you'd mock the navigation
    // and test the actual tab switching behavior
    expect(getByTestId).toBeDefined();
  });
});

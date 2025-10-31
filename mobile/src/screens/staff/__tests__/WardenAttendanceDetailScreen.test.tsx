import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { WardenAttendanceDetailScreen } from '../WardenAttendanceDetailScreen';

// Mock dependencies
jest.mock('../../../store/auth.store', () => ({
  useAuthStore: () => ({
    user: { id: 1, name: 'Test Warden', role: 'warden' },
  }),
}));

jest.mock('../../../services/api.service', () => ({
  apiService: {
    get: jest.fn().mockResolvedValue({
      data: [
        {
          id: 1,
          name: 'John Doe',
          email: 'john.doe@student.com',
          phone: '+1234567890',
          room_id: 1,
          room_number: '101',
          hostel_id: 1,
          hostel_name: 'Hostel A',
          tenant_id: 'tenant_1',
          created_at: '2025-01-01T00:00:00Z',
          updated_at: '2025-01-01T00:00:00Z',
        },
        {
          id: 2,
          name: 'Jane Smith',
          email: 'jane.smith@student.com',
          phone: '+1234567891',
          room_id: 1,
          room_number: '101',
          hostel_id: 1,
          hostel_name: 'Hostel A',
          tenant_id: 'tenant_1',
          created_at: '2025-01-01T00:00:00Z',
          updated_at: '2025-01-01T00:00:00Z',
        },
      ],
    }),
    post: jest.fn().mockResolvedValue({}),
  },
}));

const mockNavigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
};

const mockRoute = {
  params: {
    roomId: 1,
    room: {
      id: 1,
      room_number: '101',
      hostel_id: 1,
      hostel_name: 'Hostel A',
      capacity: 4,
      allocated_students: 2,
      tenant_id: 'tenant_1',
      created_at: '2025-01-01T00:00:00Z',
      updated_at: '2025-01-01T00:00:00Z',
    },
  },
};

describe('WardenAttendanceDetailScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders students list correctly', async () => {
    const { getByText } = render(
      <WardenAttendanceDetailScreen navigation={mockNavigation} route={mockRoute} />
    );

    // Wait for the component to load data
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(getByText('101')).toBeTruthy();
    expect(getByText('Hostel A • 2 students')).toBeTruthy();
    expect(getByText('John Doe')).toBeTruthy();
    expect(getByText('Jane Smith')).toBeTruthy();
  });

  it('updates attendance when radio button is pressed', async () => {
    const { getByText } = render(
      <WardenAttendanceDetailScreen navigation={mockNavigation} route={mockRoute} />
    );

    // Wait for the component to load data
    await new Promise(resolve => setTimeout(resolve, 0));

    // Find and press the "Absent (A)" radio for John Doe
    const absentRadio = getByText('Absent (A)');
    fireEvent.press(absentRadio);

    // Verify the attendance count updates
    expect(getByText('1')).toBeTruthy(); // Present count should decrease to 1
    expect(getByText('1')).toBeTruthy(); // Absent count should increase to 1
  });

  it('submits attendance when submit button is pressed', async () => {
    const { getByText } = render(
      <WardenAttendanceDetailScreen navigation={mockNavigation} route={mockRoute} />
    );

    // Wait for the component to load data
    await new Promise(resolve => setTimeout(resolve, 0));

    const submitButton = getByText('Submit Attendance');
    fireEvent.press(submitButton);

    // Should show confirmation alert
    expect(getByText('Submit Attendance')).toBeTruthy();
    expect(getByText('Mark attendance for 2 students?')).toBeTruthy();
  });

  it('navigates back when back button is pressed', async () => {
    const { getByText } = render(
      <WardenAttendanceDetailScreen navigation={mockNavigation} route={mockRoute} />
    );

    // Wait for the component to load data
    await new Promise(resolve => setTimeout(resolve, 0));

    const backButton = getByText('←');
    fireEvent.press(backButton);

    expect(mockNavigation.goBack).toHaveBeenCalled();
  });

  it('shows correct initial attendance counts', async () => {
    const { getByText } = render(
      <WardenAttendanceDetailScreen navigation={mockNavigation} route={mockRoute} />
    );

    // Wait for the component to load data
    await new Promise(resolve => setTimeout(resolve, 0));

    // Should show 2 present (default), 0 absent, 0 leave
    expect(getByText('2')).toBeTruthy(); // Present count
    expect(getByText('0')).toBeTruthy(); // Absent count
    expect(getByText('0')).toBeTruthy(); // Leave count
  });
});

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { WardenAttendanceRoomsScreen } from '../WardenAttendanceRoomsScreen';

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
          room_number: '101',
          hostel_id: 1,
          hostel_name: 'Hostel A',
          capacity: 4,
          allocated_students: 4,
          tenant_id: 'tenant_1',
          created_at: '2025-01-01T00:00:00Z',
          updated_at: '2025-01-01T00:00:00Z',
        },
        {
          id: 2,
          room_number: '102',
          hostel_id: 1,
          hostel_name: 'Hostel A',
          capacity: 4,
          allocated_students: 2,
          tenant_id: 'tenant_1',
          created_at: '2025-01-01T00:00:00Z',
          updated_at: '2025-01-01T00:00:00Z',
        },
      ],
    }),
  },
}));

const mockNavigation = {
  navigate: jest.fn(),
};

describe('WardenAttendanceRoomsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders rooms list correctly', async () => {
    const { getByText } = render(
      <WardenAttendanceRoomsScreen navigation={mockNavigation} />
    );

    // Wait for the component to load data
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(getByText('Attendance')).toBeTruthy();
    expect(getByText('Select a room to mark attendance')).toBeTruthy();
    expect(getByText('Rooms (2)')).toBeTruthy();
    expect(getByText('101')).toBeTruthy();
    expect(getByText('102')).toBeTruthy();
  });

  it('navigates to attendance detail when room is pressed', async () => {
    const { getByText } = render(
      <WardenAttendanceRoomsScreen navigation={mockNavigation} />
    );

    // Wait for the component to load data
    await new Promise(resolve => setTimeout(resolve, 0));

    const room101 = getByText('101');
    fireEvent.press(room101);

    expect(mockNavigation.navigate).toHaveBeenCalledWith('WardenAttendanceDetail', {
      roomId: 1,
      room: expect.objectContaining({
        id: 1,
        room_number: '101',
      }),
    });
  });

  it('calculates occupancy rate correctly', async () => {
    const { getByText } = render(
      <WardenAttendanceRoomsScreen navigation={mockNavigation} />
    );

    // Wait for the component to load data
    await new Promise(resolve => setTimeout(resolve, 0));

    // Room 101 should show 100% occupancy (4/4)
    expect(getByText('100%')).toBeTruthy();
    // Room 102 should show 50% occupancy (2/4)
    expect(getByText('50%')).toBeTruthy();
  });
});

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import OutPassList from '../../src/screens/Student/OutPassList';
import { useStudentStore } from '../../src/store/student';

// Mock the store
jest.mock('../../src/store/student');
jest.mock('../../src/utils/http');

const mockUseStudentStore = useStudentStore as jest.MockedFunction<typeof useStudentStore>;

describe('OutPassList', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });
  });

  it('renders loading state correctly', () => {
    mockUseStudentStore.mockReturnValue({
      outpasses: [],
      notices: [],
      loading: { outpasses: true, notices: false, creating: false },
      error: null,
      loadOutpasses: jest.fn(),
      createOutpass: jest.fn(),
      loadNotices: jest.fn(),
      clearError: jest.fn(),
    });

    render(
      <QueryClientProvider client={queryClient}>
        <OutPassList />
      </QueryClientProvider>
    );

    expect(screen.getByText('Loading out-passes...')).toBeTruthy();
  });

  it('renders empty state when no out-passes', async () => {
    mockUseStudentStore.mockReturnValue({
      outpasses: [],
      notices: [],
      loading: { outpasses: false, notices: false, creating: false },
      error: null,
      loadOutpasses: jest.fn(),
      createOutpass: jest.fn(),
      loadNotices: jest.fn(),
      clearError: jest.fn(),
    });

    render(
      <QueryClientProvider client={queryClient}>
        <OutPassList />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('No out-passes found')).toBeTruthy();
      expect(screen.getByText('Tap the + button to create your first out-pass')).toBeTruthy();
    });
  });

  it('renders out-pass list correctly', async () => {
    const mockOutpasses = [
      {
        id: '1',
        tenant_id: 'tenant-1',
        student_id: 'student-1',
        hostel_id: 'hostel-1',
        reason: 'normal' as const,
        overnight: false,
        status: 'approved' as const,
        requested_at: '2025-10-06T10:00:00Z',
        valid_until: '2025-10-06T18:00:00Z',
        student: {
          user: {
            name: 'John Doe',
            email: 'john@example.com',
          },
        },
        hostel: {
          name: 'Hostel A',
        },
      },
    ];

    mockUseStudentStore.mockReturnValue({
      outpasses: mockOutpasses,
      notices: [],
      loading: { outpasses: false, notices: false, creating: false },
      error: null,
      loadOutpasses: jest.fn(),
      createOutpass: jest.fn(),
      loadNotices: jest.fn(),
      clearError: jest.fn(),
    });

    render(
      <QueryClientProvider client={queryClient}>
        <OutPassList />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('NORMAL')).toBeTruthy();
      expect(screen.getByText('APPROVED')).toBeTruthy();
      expect(screen.getByText('Hostel: Hostel A')).toBeTruthy();
    });
  });
});

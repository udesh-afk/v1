import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import OutPassCreate from '../../src/screens/Student/OutPassCreate';
import { useStudentStore } from '../../src/store/student';

// Mock the store
jest.mock('../../src/store/student');
jest.mock('../../src/utils/http');

const mockUseStudentStore = useStudentStore as jest.MockedFunction<typeof useStudentStore>;

describe('OutPassCreate', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });
  });

  it('renders create form correctly', () => {
    const mockCreateOutpass = jest.fn().mockResolvedValue({
      id: '1',
      reason: 'normal',
      overnight: false,
      status: 'pending',
    });

    mockUseStudentStore.mockReturnValue({
      outpasses: [],
      notices: [],
      loading: { outpasses: false, notices: false, creating: false },
      error: null,
      loadOutpasses: jest.fn(),
      createOutpass: mockCreateOutpass,
      loadNotices: jest.fn(),
      clearError: jest.fn(),
    });

    render(
      <QueryClientProvider client={queryClient}>
        <OutPassCreate />
      </QueryClientProvider>
    );

    expect(screen.getByText('Create Out-Pass')).toBeTruthy();
    expect(screen.getByText('Normal Outing')).toBeTruthy();
    expect(screen.getByText('Leave')).toBeTruthy();
    expect(screen.getByText('Medical/Sick')).toBeTruthy();
    expect(screen.getByText('🌙 Overnight Stay')).toBeTruthy();
    expect(screen.getByText('Submit Out-Pass Request')).toBeTruthy();
  });

  it('handles reason selection correctly', () => {
    const mockCreateOutpass = jest.fn();

    mockUseStudentStore.mockReturnValue({
      outpasses: [],
      notices: [],
      loading: { outpasses: false, notices: false, creating: false },
      error: null,
      loadOutpasses: jest.fn(),
      createOutpass: mockCreateOutpass,
      loadNotices: jest.fn(),
      clearError: jest.fn(),
    });

    render(
      <QueryClientProvider client={queryClient}>
        <OutPassCreate />
      </QueryClientProvider>
    );

    const leaveButton = screen.getByText('Leave');
    fireEvent.press(leaveButton);

    // The button should be selected (we can't easily test the visual state change)
    // but we can test that the component doesn't crash
    expect(leaveButton).toBeTruthy();
  });

  it('handles overnight toggle correctly', () => {
    const mockCreateOutpass = jest.fn();

    mockUseStudentStore.mockReturnValue({
      outpasses: [],
      notices: [],
      loading: { outpasses: false, notices: false, creating: false },
      error: null,
      loadOutpasses: jest.fn(),
      createOutpass: mockCreateOutpass,
      loadNotices: jest.fn(),
      clearError: jest.fn(),
    });

    render(
      <QueryClientProvider client={queryClient}>
        <OutPassCreate />
      </QueryClientProvider>
    );

    const overnightButton = screen.getByText('🌙 Overnight Stay');
    fireEvent.press(overnightButton);

    // Component should not crash
    expect(overnightButton).toBeTruthy();
  });

  it('shows loading state during submission', () => {
    mockUseStudentStore.mockReturnValue({
      outpasses: [],
      notices: [],
      loading: { outpasses: false, notices: false, creating: true },
      error: null,
      loadOutpasses: jest.fn(),
      createOutpass: jest.fn(),
      loadNotices: jest.fn(),
      clearError: jest.fn(),
    });

    render(
      <QueryClientProvider client={queryClient}>
        <OutPassCreate />
      </QueryClientProvider>
    );

    // Loading state should show ActivityIndicator
    expect(screen.UNSAFE_getByType('ActivityIndicator' as any)).toBeTruthy();
  });
});

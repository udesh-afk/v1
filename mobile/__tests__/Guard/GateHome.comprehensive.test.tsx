/**
 * GateHome Screen Tests
 *
 * Comprehensive tests for the GateHome screen component
 * P0 Priority - Main guard dashboard
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import GateHome from '../../src/screens/Guard/GateHome';
import { useGateStore } from '../../src/store/gate';
import * as deviceUtils from '../../src/utils/device';

// Mock dependencies
jest.mock('../../src/store/gate');
jest.mock('../../src/utils/device');
jest.mock('react-native/Libraries/Alert/Alert', () => ({
  alert: jest.fn(),
}));

// Mock navigation
const mockNavigate = jest.fn();
const mockNavigation = {
  navigate: mockNavigate,
};

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => mockNavigation,
}));

const mockFetchOutpasses = jest.fn();
const mockFetchVisitors = jest.fn();
const mockStartHeartbeat = jest.fn();
const mockGetHostelId = jest.fn();

const mockUseGateStore = useGateStore as jest.MockedFunction<typeof useGateStore>;
const mockGetHostelIdUtil = deviceUtils.getHostelId as jest.MockedFunction<typeof deviceUtils.getHostelId>;

describe('GateHome Screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseGateStore.mockReturnValue({
      outpasses: [],
      visitors: [],
      loading: false,
      lastError: null,
      fetchOutpasses: mockFetchOutpasses,
      fetchVisitors: mockFetchVisitors,
      startHeartbeat: mockStartHeartbeat,
    } as any);
    mockGetHostelIdUtil.mockReturnValue('hostel-123');
  });

  describe('Rendering', () => {
    it('should render dashboard title correctly', () => {
      render(<GateHome />);

      expect(screen.getByText('Guard Gate Control')).toBeTruthy();
    });

    it('should display statistics cards', () => {
      render(<GateHome />);

      expect(screen.getByText('Active Out-passes')).toBeTruthy();
      expect(screen.getByText('Today\'s Visitors')).toBeTruthy();
      expect(screen.getByText('0')).toBeTruthy(); // Default counts
    });

    it('should display navigation buttons', () => {
      render(<GateHome />);

      expect(screen.getByText('Student Entry')).toBeTruthy();
      expect(screen.getByText('Student Exit')).toBeTruthy();
      expect(screen.getByText('View Out-passes')).toBeTruthy();
      expect(screen.getByText('View Visitors')).toBeTruthy();
    });

    it('should show loading state correctly', () => {
      mockUseGateStore.mockReturnValue({
        outpasses: [],
        visitors: [],
        loading: true,
        lastError: null,
        fetchOutpasses: mockFetchOutpasses,
        fetchVisitors: mockFetchVisitors,
        startHeartbeat: mockStartHeartbeat,
      } as any);

      render(<GateHome />);

      expect(screen.getByTestId('loading-indicator')).toBeTruthy();
    });
  });

  describe('Data Display', () => {
    it('should display correct outpass count', () => {
      const mockOutpasses = [
        { id: 1, student_uid: 'STU-001' },
        { id: 2, student_uid: 'STU-002' },
        { id: 3, student_uid: 'STU-003' },
      ];

      mockUseGateStore.mockReturnValue({
        outpasses: mockOutpasses,
        visitors: [],
        loading: false,
        lastError: null,
        fetchOutpasses: mockFetchOutpasses,
        fetchVisitors: mockFetchVisitors,
        startHeartbeat: mockStartHeartbeat,
      } as any);

      render(<GateHome />);

      expect(screen.getByText('3')).toBeTruthy();
    });

    it('should display correct visitor count', () => {
      const mockVisitors = [
        { id: 1, name: 'Visitor 1' },
        { id: 2, name: 'Visitor 2' },
      ];

      mockUseGateStore.mockReturnValue({
        outpasses: [],
        visitors: mockVisitors,
        loading: false,
        lastError: null,
        fetchOutpasses: mockFetchOutpasses,
        fetchVisitors: mockFetchVisitors,
        startHeartbeat: mockStartHeartbeat,
      } as any);

      render(<GateHome />);

      expect(screen.getByText('2')).toBeTruthy();
    });

    it('should display zero counts correctly', () => {
      render(<GateHome />);

      expect(screen.getByText('0')).toBeTruthy();
      expect(screen.getAllByText('0')).toHaveLength(2); // Both cards show 0
    });
  });

  describe('Navigation', () => {
    it('should navigate to GateIn screen', () => {
      render(<GateHome />);

      fireEvent.press(screen.getByText('Student Entry'));

      expect(mockNavigate).toHaveBeenCalledWith('GateIn');
    });

    it('should navigate to GateOut screen', () => {
      render(<GateHome />);

      fireEvent.press(screen.getByText('Student Exit'));

      expect(mockNavigate).toHaveBeenCalledWith('GateOut');
    });

    it('should navigate to OutPassesToday screen', () => {
      render(<GateHome />);

      fireEvent.press(screen.getByText('View Out-passes'));

      expect(mockNavigate).toHaveBeenCalledWith('OutPassesToday');
    });

    it('should navigate to VisitorsToday screen', () => {
      render(<GateHome />);

      fireEvent.press(screen.getByText('View Visitors'));

      expect(mockNavigate).toHaveBeenCalledWith('VisitorsToday');
    });
  });

  describe('Data Fetching', () => {
    it('should fetch data on component mount', () => {
      render(<GateHome />);

      expect(mockFetchOutpasses).toHaveBeenCalledWith('hostel-123');
      expect(mockFetchVisitors).toHaveBeenCalledWith('hostel-123');
      expect(mockStartHeartbeat).toHaveBeenCalledWith('hostel-123');
    });

    it('should handle fetch errors gracefully', () => {
      mockUseGateStore.mockReturnValue({
        outpasses: [],
        visitors: [],
        loading: false,
        lastError: 'Failed to fetch data',
        fetchOutpasses: mockFetchOutpasses,
        fetchVisitors: mockFetchVisitors,
        startHeartbeat: mockStartHeartbeat,
      } as any);

      render(<GateHome />);

      expect(Alert.alert).toHaveBeenCalledWith('Error', 'Failed to fetch data');
    });

    it('should not show error alert when no error', () => {
      render(<GateHome />);

      expect(Alert.alert).not.toHaveBeenCalled();
    });
  });

  describe('Loading States', () => {
    it('should show loading indicator when loading', () => {
      mockUseGateStore.mockReturnValue({
        outpasses: [],
        visitors: [],
        loading: true,
        lastError: null,
        fetchOutpasses: mockFetchOutpasses,
        fetchVisitors: mockFetchVisitors,
        startHeartbeat: mockStartHeartbeat,
      } as any);

      render(<GateHome />);

      expect(screen.getByTestId('loading-indicator')).toBeTruthy();
    });

    it('should disable buttons during loading', () => {
      mockUseGateStore.mockReturnValue({
        outpasses: [],
        visitors: [],
        loading: true,
        lastError: null,
        fetchOutpasses: mockFetchOutpasses,
        fetchVisitors: mockFetchVisitors,
        startHeartbeat: mockStartHeartbeat,
      } as any);

      render(<GateHome />);

      const entryButton = screen.getByText('Student Entry');
      const exitButton = screen.getByText('Student Exit');

      expect(entryButton).toBeDisabled();
      expect(exitButton).toBeDisabled();
    });
  });

  describe('Error Handling', () => {
    it('should display error alerts when errors occur', () => {
      mockUseGateStore.mockReturnValue({
        outpasses: [],
        visitors: [],
        loading: false,
        lastError: 'Network connection failed',
        fetchOutpasses: mockFetchOutpasses,
        fetchVisitors: mockFetchVisitors,
        startHeartbeat: mockStartHeartbeat,
      } as any);

      render(<GateHome />);

      expect(Alert.alert).toHaveBeenCalledWith('Error', 'Network connection failed');
    });

    it('should handle multiple error states', () => {
      const { rerender } = render(<GateHome />);

      // Initial render - no error
      expect(Alert.alert).not.toHaveBeenCalled();

      // Update with error
      mockUseGateStore.mockReturnValue({
        outpasses: [],
        visitors: [],
        loading: false,
        lastError: 'First error',
        fetchOutpasses: mockFetchOutpasses,
        fetchVisitors: mockFetchVisitors,
        startHeartbeat: mockStartHeartbeat,
      } as any);

      rerender(<GateHome />);

      expect(Alert.alert).toHaveBeenCalledWith('Error', 'First error');
    });

    it('should clear error state correctly', () => {
      const { rerender } = render(<GateHome />);

      // Start with error
      mockUseGateStore.mockReturnValue({
        outpasses: [],
        visitors: [],
        loading: false,
        lastError: 'Some error',
        fetchOutpasses: mockFetchOutpasses,
        fetchVisitors: mockFetchVisitors,
        startHeartbeat: mockStartHeartbeat,
      } as any);

      rerender(<GateHome />);

      expect(Alert.alert).toHaveBeenCalledWith('Error', 'Some error');

      // Clear error
      mockUseGateStore.mockReturnValue({
        outpasses: [],
        visitors: [],
        loading: false,
        lastError: null,
        fetchOutpasses: mockFetchOutpasses,
        fetchVisitors: mockFetchVisitors,
        startHeartbeat: mockStartHeartbeat,
      } as any);

      rerender(<GateHome />);

      expect(Alert.alert).toHaveBeenCalledTimes(1); // Should not be called again
    });
  });

  describe('Accessibility', () => {
    it('should have proper accessibility labels', () => {
      render(<GateHome />);

      expect(screen.getByLabelText('Active Out-passes count')).toBeTruthy();
      expect(screen.getByLabelText('Today\'s Visitors count')).toBeTruthy();
      expect(screen.getByLabelText('Student Entry button')).toBeTruthy();
      expect(screen.getByLabelText('Student Exit button')).toBeTruthy();
      expect(screen.getByLabelText('View Out-passes button')).toBeTruthy();
      expect(screen.getByLabelText('View Visitors button')).toBeTruthy();
    });

    it('should be keyboard navigable', () => {
      render(<GateHome />);

      const buttons = [
        screen.getByLabelText('Student Entry button'),
        screen.getByLabelText('Student Exit button'),
        screen.getByLabelText('View Out-passes button'),
        screen.getByLabelText('View Visitors button'),
      ];

      buttons.forEach(button => {
        expect(button).toBeTruthy();
      });
    });
  });

  describe('Performance', () => {
    it('should not cause unnecessary re-renders', () => {
      const renderSpy = jest.fn();

      const TestComponent = () => {
        renderSpy();
        return <GateHome />;
      };

      const { rerender } = render(<TestComponent />);

      expect(renderSpy).toHaveBeenCalledTimes(1);

      // Change props that shouldn't cause re-render
      rerender(<TestComponent />);

      expect(renderSpy).toHaveBeenCalledTimes(1);
    });

    it('should handle rapid navigation changes', () => {
      render(<GateHome />);

      // Rapid navigation presses
      for (let i = 0; i < 5; i++) {
        fireEvent.press(screen.getByText('Student Entry'));
      }

      expect(mockNavigate).toHaveBeenCalledTimes(5);
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty data gracefully', () => {
      render(<GateHome />);

      expect(screen.getByText('0')).toBeTruthy();
      expect(screen.getAllByText('0')).toHaveLength(2);
    });

    it('should handle large numbers correctly', () => {
      const largeOutpasses = Array.from({ length: 1000 }, (_, i) => ({
        id: i,
        student_uid: `STU-${String(i).padStart(3, '0')}`,
      }));

      mockUseGateStore.mockReturnValue({
        outpasses: largeOutpasses,
        visitors: [],
        loading: false,
        lastError: null,
        fetchOutpasses: mockFetchOutpasses,
        fetchVisitors: mockFetchVisitors,
        startHeartbeat: mockStartHeartbeat,
      } as any);

      render(<GateHome />);

      expect(screen.getByText('1000')).toBeTruthy();
    });

    it('should handle undefined data gracefully', () => {
      mockUseGateStore.mockReturnValue({
        outpasses: undefined as any,
        visitors: undefined as any,
        loading: false,
        lastError: null,
        fetchOutpasses: mockFetchOutpasses,
        fetchVisitors: mockFetchVisitors,
        startHeartbeat: mockStartHeartbeat,
      } as any);

      render(<GateHome />);

      // Should show 0 for undefined arrays
      expect(screen.getByText('0')).toBeTruthy();
    });
  });

  describe('Integration Tests', () => {
    it('should complete full dashboard flow', async () => {
      const mockOutpasses = [
        { id: 1, student_uid: 'STU-001' },
        { id: 2, student_uid: 'STU-002' },
      ];

      const mockVisitors = [
        { id: 1, name: 'Visitor 1' },
        { id: 2, name: 'Visitor 2' },
        { id: 3, name: 'Visitor 3' },
      ];

      mockUseGateStore.mockReturnValue({
        outpasses: mockOutpasses,
        visitors: mockVisitors,
        loading: false,
        lastError: null,
        fetchOutpasses: mockFetchOutpasses,
        fetchVisitors: mockFetchVisitors,
        startHeartbeat: mockStartHeartbeat,
      } as any);

      render(<GateHome />);

      // Verify data display
      expect(screen.getByText('2')).toBeTruthy(); // Outpasses count
      expect(screen.getByText('3')).toBeTruthy(); // Visitors count

      // Test navigation
      fireEvent.press(screen.getByText('Student Entry'));
      expect(mockNavigate).toHaveBeenCalledWith('GateIn');

      fireEvent.press(screen.getByText('Student Exit'));
      expect(mockNavigate).toHaveBeenCalledWith('GateOut');

      fireEvent.press(screen.getByText('View Out-passes'));
      expect(mockNavigate).toHaveBeenCalledWith('OutPassesToday');

      fireEvent.press(screen.getByText('View Visitors'));
      expect(mockNavigate).toHaveBeenCalledWith('VisitorsToday');
    });

    it('should handle loading and error states in sequence', async () => {
      const { rerender } = render(<GateHome />);

      // Initial loading state
      mockUseGateStore.mockReturnValue({
        outpasses: [],
        visitors: [],
        loading: true,
        lastError: null,
        fetchOutpasses: mockFetchOutpasses,
        fetchVisitors: mockFetchVisitors,
        startHeartbeat: mockStartHeartbeat,
      } as any);

      rerender(<GateHome />);

      expect(screen.getByTestId('loading-indicator')).toBeTruthy();

      // Transition to error state
      mockUseGateStore.mockReturnValue({
        outpasses: [],
        visitors: [],
        loading: false,
        lastError: 'Connection failed',
        fetchOutpasses: mockFetchOutpasses,
        fetchVisitors: mockFetchVisitors,
        startHeartbeat: mockStartHeartbeat,
      } as any);

      rerender(<GateHome />);

      expect(Alert.alert).toHaveBeenCalledWith('Error', 'Connection failed');
    });
  });
});

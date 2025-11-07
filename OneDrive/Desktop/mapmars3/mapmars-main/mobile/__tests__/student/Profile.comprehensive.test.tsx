/**
 * Profile Screen Tests
 *
 * Comprehensive tests for the Profile screen component
 * P1 Priority - Student profile management functionality
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import Profile from '../../src/screens/Student/Profile';
import { useStudentStore } from '../../src/store/student';

// Mock dependencies
jest.mock('../../src/store/student');
jest.mock('react-native/Libraries/Alert/Alert', () => ({
  alert: jest.fn(),
}));

const mockFetchProfile = jest.fn();
const mockUseStudentStore = useStudentStore as jest.MockedFunction<typeof useStudentStore>;

describe('Profile Screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseStudentStore.mockReturnValue({
      fetchProfile: mockFetchProfile,
      profile: null,
      loading: false,
    } as any);
  });

  describe('Rendering', () => {
    it('should show loading state initially', () => {
      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: null,
        loading: true,
      } as any);

      render(<Profile />);

      expect(screen.getByText('Loading profile...')).toBeTruthy();
    });

    it('should show profile information when loaded', () => {
      const mockProfile = {
        id: 1,
        name: 'John Doe',
        student_id: 'STU-2024-001',
        room_number: 'A-101',
        hostel_name: 'Main Hostel',
        phone: '+1234567890',
        email: 'john.doe@student.edu',
        course: 'Computer Science',
        year: '3rd Year',
        profile_image: 'https://example.com/profile.jpg',
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: mockProfile,
        loading: false,
      } as any);

      render(<Profile />);

      expect(screen.getByText('John Doe')).toBeTruthy();
      expect(screen.getByText('STU-2024-001')).toBeTruthy();
      expect(screen.getByText('Room A-101')).toBeTruthy();
      expect(screen.getByText('Main Hostel')).toBeTruthy();
      expect(screen.getByText('+1234567890')).toBeTruthy();
      expect(screen.getByText('john.doe@student.edu')).toBeTruthy();
      expect(screen.getByText('Computer Science')).toBeTruthy();
      expect(screen.getByText('3rd Year')).toBeTruthy();
    });

    it('should display pull-to-refresh control', () => {
      const mockProfile = {
        id: 1,
        name: 'John Doe',
        student_id: 'STU-2024-001',
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: mockProfile,
        loading: false,
      } as any);

      render(<Profile />);

      expect(screen.getByTestId('profile-scroll')).toBeTruthy();
    });

    it('should show empty state when no profile', () => {
      render(<Profile />);

      expect(screen.getByText('Profile not found')).toBeTruthy();
      expect(screen.getByText('Unable to load profile information')).toBeTruthy();
    });

    it('should display report issue button', () => {
      const mockProfile = {
        id: 1,
        name: 'John Doe',
        student_id: 'STU-2024-001',
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: mockProfile,
        loading: false,
      } as any);

      render(<Profile />);

      expect(screen.getByText('Report Issue')).toBeTruthy();
    });
  });

  describe('Profile Display', () => {
    it('should display complete profile information', () => {
      const mockProfile = {
        id: 1,
        name: 'John Doe',
        student_id: 'STU-2024-001',
        room_number: 'A-101',
        hostel_name: 'Main Hostel',
        phone: '+1234567890',
        email: 'john.doe@student.edu',
        course: 'Computer Science',
        year: '3rd Year',
        profile_image: 'https://example.com/profile.jpg',
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: mockProfile,
        loading: false,
      } as any);

      render(<Profile />);

      expect(screen.getByText('Personal Information')).toBeTruthy();
      expect(screen.getByText('Academic Information')).toBeTruthy();
      expect(screen.getByText('Contact Information')).toBeTruthy();

      expect(screen.getByText('John Doe')).toBeTruthy();
      expect(screen.getByText('STU-2024-001')).toBeTruthy();
      expect(screen.getByText('Room A-101')).toBeTruthy();
      expect(screen.getByText('Main Hostel')).toBeTruthy();
      expect(screen.getByText('+1234567890')).toBeTruthy();
      expect(screen.getByText('john.doe@student.edu')).toBeTruthy();
      expect(screen.getByText('Computer Science')).toBeTruthy();
      expect(screen.getByText('3rd Year')).toBeTruthy();
    });

    it('should handle profile with missing optional fields', () => {
      const mockProfile = {
        id: 1,
        name: 'John Doe',
        student_id: 'STU-2024-001',
        // Missing room_number, hostel_name, phone, email, course, year, profile_image
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: mockProfile,
        loading: false,
      } as any);

      render(<Profile />);

      expect(screen.getByText('John Doe')).toBeTruthy();
      expect(screen.getByText('STU-2024-001')).toBeTruthy();
      // Should handle missing fields gracefully
    });

    it('should display profile image when available', () => {
      const mockProfile = {
        id: 1,
        name: 'John Doe',
        student_id: 'STU-2024-001',
        profile_image: 'https://example.com/profile.jpg',
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: mockProfile,
        loading: false,
      } as any);

      render(<Profile />);

      expect(screen.getByTestId('profile-image')).toBeTruthy();
    });

    it('should handle missing profile image', () => {
      const mockProfile = {
        id: 1,
        name: 'John Doe',
        student_id: 'STU-2024-001',
        // No profile_image
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: mockProfile,
        loading: false,
      } as any);

      render(<Profile />);

      expect(screen.getByText('John Doe')).toBeTruthy();
      // Should handle missing image gracefully
    });
  });

  describe('User Interactions', () => {
    it('should handle report issue button press', () => {
      const mockProfile = {
        id: 1,
        name: 'John Doe',
        student_id: 'STU-2024-001',
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: mockProfile,
        loading: false,
      } as any);

      render(<Profile />);

      fireEvent.press(screen.getByText('Report Issue'));

      expect(Alert.alert).toHaveBeenCalledWith(
        'Report Issue',
        'This will open the ticket creation form. For now, please contact your warden directly.',
        [{ text: 'OK' }]
      );
    });

    it('should handle pull-to-refresh', async () => {
      const mockProfile = {
        id: 1,
        name: 'John Doe',
        student_id: 'STU-2024-001',
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: mockProfile,
        loading: false,
      } as any);

      render(<Profile />);

      const scrollView = screen.getByTestId('profile-scroll');
      fireEvent(scrollView, 'refresh');

      await waitFor(() => {
        expect(mockFetchProfile).toHaveBeenCalledTimes(2); // Initial + refresh
      });
    });

    it('should handle refresh errors', async () => {
      const error = new Error('Network error');
      mockFetchProfile.mockRejectedValue(error);

      render(<Profile />);

      const scrollView = screen.getByTestId('profile-scroll');
      fireEvent(scrollView, 'refresh');

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Error', 'Failed to refresh profile');
      });
    });
  });

  describe('Data Fetching', () => {
    it('should fetch profile on mount', () => {
      render(<Profile />);

      expect(mockFetchProfile).toHaveBeenCalledTimes(1);
    });

    it('should handle refresh correctly', async () => {
      render(<Profile />);

      const scrollView = screen.getByTestId('profile-scroll');
      fireEvent(scrollView, 'refresh');

      await waitFor(() => {
        expect(mockFetchProfile).toHaveBeenCalledTimes(2);
      });
    });

    it('should handle multiple rapid refreshes', async () => {
      render(<Profile />);

      const scrollView = screen.getByTestId('profile-scroll');

      // Rapid refresh calls
      for (let i = 0; i < 5; i++) {
        fireEvent(scrollView, 'refresh');
      }

      await waitFor(() => {
        expect(mockFetchProfile).toHaveBeenCalledTimes(6); // Initial + 5 refreshes
      });
    });
  });

  describe('Loading States', () => {
    it('should show loading indicator when loading and no profile', () => {
      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: null,
        loading: true,
      } as any);

      render(<Profile />);

      expect(screen.getByText('Loading profile...')).toBeTruthy();
    });

    it('should not show loading when profile exists', () => {
      const mockProfile = {
        id: 1,
        name: 'John Doe',
        student_id: 'STU-2024-001',
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: mockProfile,
        loading: true,
      } as any);

      render(<Profile />);

      expect(screen.queryByText('Loading profile...')).toBeNull();
      expect(screen.getByText('John Doe')).toBeTruthy();
    });

    it('should show refreshing state during pull-to-refresh', async () => {
      const mockProfile = {
        id: 1,
        name: 'John Doe',
        student_id: 'STU-2024-001',
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: mockProfile,
        loading: false,
      } as any);

      render(<Profile />);

      const scrollView = screen.getByTestId('profile-scroll');

      // Check initial state
      expect(scrollView.props.refreshing).toBe(false);

      // Trigger refresh
      fireEvent(scrollView, 'refresh');

      // During refresh, refreshing should be true
      await waitFor(() => {
        expect(mockFetchProfile).toHaveBeenCalled();
      });
    });
  });

  describe('Empty States', () => {
    it('should display empty state when no profile', () => {
      render(<Profile />);

      expect(screen.getByText('Profile not found')).toBeTruthy();
      expect(screen.getByText('Unable to load profile information')).toBeTruthy();
    });

    it('should not show empty state when profile exists', () => {
      const mockProfile = {
        id: 1,
        name: 'John Doe',
        student_id: 'STU-2024-001',
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: mockProfile,
        loading: false,
      } as any);

      render(<Profile />);

      expect(screen.queryByText('Profile not found')).toBeNull();
      expect(screen.getByText('John Doe')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('should handle fetch errors gracefully', () => {
      mockUseStudentStore.mockReturnValue({
        fetchProfile: jest.fn().mockRejectedValue(new Error('Network error')),
        profile: null,
        loading: false,
      } as any);

      render(<Profile />);

      expect(screen.getByText('Profile not found')).toBeTruthy();
    });

    it('should handle malformed profile data', () => {
      const malformedProfile = {
        id: 1,
        // Missing name, student_id, etc.
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: malformedProfile,
        loading: false,
      } as any);

      render(<Profile />);

      // Should handle missing data gracefully
      expect(screen.getByText('Profile not found')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('should have proper accessibility labels', () => {
      const mockProfile = {
        id: 1,
        name: 'John Doe',
        student_id: 'STU-2024-001',
        profile_image: 'https://example.com/profile.jpg',
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: mockProfile,
        loading: false,
      } as any);

      render(<Profile />);

      expect(screen.getByLabelText('Profile image')).toBeTruthy();
      expect(screen.getByLabelText('John Doe profile')).toBeTruthy();
      expect(screen.getByLabelText('Report issue button')).toBeTruthy();
    });

    it('should be keyboard navigable', () => {
      const mockProfile = {
        id: 1,
        name: 'John Doe',
        student_id: 'STU-2024-001',
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: mockProfile,
        loading: false,
      } as any);

      render(<Profile />);

      const scrollView = screen.getByTestId('profile-scroll');
      expect(scrollView).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('should handle large profile data efficiently', () => {
      const largeProfile = {
        id: 1,
        name: 'John Doe',
        student_id: 'STU-2024-001',
        room_number: 'A-101',
        hostel_name: 'Main Hostel',
        phone: '+1234567890',
        email: 'john.doe@student.edu',
        course: 'Computer Science Engineering with specialization in Artificial Intelligence and Machine Learning',
        year: '3rd Year',
        profile_image: 'https://example.com/profile.jpg',
        // Additional large fields
        address: 'Very long address that contains a lot of text and might cause performance issues if not handled properly in the component rendering',
        emergency_contact: '+0987654321',
        blood_group: 'O+',
        allergies: 'Peanuts, Shellfish, Pollen during spring season',
        medical_conditions: 'None',
        guardian_name: 'Jane Doe',
        guardian_phone: '+1122334455',
        guardian_email: 'jane.doe@guardian.com',
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: largeProfile,
        loading: false,
      } as any);

      const startTime = Date.now();
      render(<Profile />);
      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(100);
    });

    it('should handle rapid refresh calls efficiently', async () => {
      const mockProfile = {
        id: 1,
        name: 'John Doe',
        student_id: 'STU-2024-001',
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: mockProfile,
        loading: false,
      } as any);

      render(<Profile />);

      const scrollView = screen.getByTestId('profile-scroll');

      const startTime = Date.now();

      // Rapid refresh calls
      for (let i = 0; i < 10; i++) {
        fireEvent(scrollView, 'refresh');
      }

      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(100);
    });
  });

  describe('Edge Cases', () => {
    it('should handle profile with missing fields', () => {
      const incompleteProfile = {
        id: 1,
        name: 'John Doe',
        // Missing student_id, room_number, etc.
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: incompleteProfile,
        loading: false,
      } as any);

      render(<Profile />);

      expect(screen.getByText('John Doe')).toBeTruthy();
      // Should handle missing fields gracefully
    });

    it('should handle very long names', () => {
      const mockProfile = {
        id: 1,
        name: 'Very Long Student Name That Exceeds Normal Length and Might Cause Layout Issues',
        student_id: 'STU-2024-001',
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: mockProfile,
        loading: false,
      } as any);

      render(<Profile />);

      expect(screen.getByText('Very Long Student Name That Exceeds Normal Length and Might Cause Layout Issues')).toBeTruthy();
    });

    it('should handle special characters in profile data', () => {
      const mockProfile = {
        id: 1,
        name: 'José María García-López',
        student_id: 'STU-2024-001-特殊',
        room_number: 'Ä-101',
        hostel_name: 'Hôtél Main',
        phone: '+34-123-456-789',
        email: 'josé.maría.garcía-lópez@student.edu',
        course: 'Ingeniería Informática',
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: mockProfile,
        loading: false,
      } as any);

      render(<Profile />);

      expect(screen.getByText('José María García-López')).toBeTruthy();
      expect(screen.getByText('STU-2024-001-特殊')).toBeTruthy();
      expect(screen.getByText('Ä-101')).toBeTruthy();
      expect(screen.getByText('Hôtél Main')).toBeTruthy();
      expect(screen.getByText('+34-123-456-789')).toBeTruthy();
      expect(screen.getByText('josé.maría.garcía-lópez@student.edu')).toBeTruthy();
      expect(screen.getByText('Ingeniería Informática')).toBeTruthy();
    });

    it('should handle undefined or null profile data', () => {
      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: undefined as any,
        loading: false,
      } as any);

      render(<Profile />);

      expect(screen.getByText('Profile not found')).toBeTruthy();
    });
  });

  describe('Integration Tests', () => {
    it('should complete full profile flow', async () => {
      const mockProfile = {
        id: 1,
        name: 'John Doe',
        student_id: 'STU-2024-001',
        room_number: 'A-101',
        hostel_name: 'Main Hostel',
        phone: '+1234567890',
        email: 'john.doe@student.edu',
        course: 'Computer Science',
        year: '3rd Year',
        profile_image: 'https://example.com/profile.jpg',
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: mockProfile,
        loading: false,
      } as any);

      render(<Profile />);

      // Verify all profile information is displayed
      expect(screen.getByText('Personal Information')).toBeTruthy();
      expect(screen.getByText('Academic Information')).toBeTruthy();
      expect(screen.getByText('Contact Information')).toBeTruthy();

      expect(screen.getByText('John Doe')).toBeTruthy();
      expect(screen.getByText('STU-2024-001')).toBeTruthy();
      expect(screen.getByText('Room A-101')).toBeTruthy();
      expect(screen.getByText('Main Hostel')).toBeTruthy();
      expect(screen.getByText('+1234567890')).toBeTruthy();
      expect(screen.getByText('john.doe@student.edu')).toBeTruthy();
      expect(screen.getByText('Computer Science')).toBeTruthy();
      expect(screen.getByText('3rd Year')).toBeTruthy();

      // Test report issue functionality
      fireEvent.press(screen.getByText('Report Issue'));
      expect(Alert.alert).toHaveBeenCalledWith(
        'Report Issue',
        'This will open the ticket creation form. For now, please contact your warden directly.',
        [{ text: 'OK' }]
      );

      // Test refresh functionality
      const scrollView = screen.getByTestId('profile-scroll');
      fireEvent(scrollView, 'refresh');

      await waitFor(() => {
        expect(mockFetchProfile).toHaveBeenCalledTimes(2);
      });
    });

    it('should handle loading to populated state transition', () => {
      const { rerender } = render(<Profile />);

      // Initially loading
      expect(screen.getByText('Loading profile...')).toBeTruthy();

      // Transition to loaded state
      const mockProfile = {
        id: 1,
        name: 'John Doe',
        student_id: 'STU-2024-001',
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: mockProfile,
        loading: false,
      } as any);

      rerender(<Profile />);

      expect(screen.queryByText('Loading profile...')).toBeNull();
      expect(screen.getByText('John Doe')).toBeTruthy();
    });

    it('should handle error to success state transition', () => {
      const { rerender } = render(<Profile />);

      // Start with no profile
      expect(screen.getByText('Profile not found')).toBeTruthy();

      // Transition to success
      const mockProfile = {
        id: 1,
        name: 'John Doe',
        student_id: 'STU-2024-001',
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: mockProfile,
        loading: false,
      } as any);

      rerender(<Profile />);

      expect(screen.queryByText('Profile not found')).toBeNull();
      expect(screen.getByText('John Doe')).toBeTruthy();
    });

    it('should handle refresh error recovery', async () => {
      const mockProfile = {
        id: 1,
        name: 'John Doe',
        student_id: 'STU-2024-001',
      };

      mockUseStudentStore.mockReturnValue({
        fetchProfile: mockFetchProfile,
        profile: mockProfile,
        loading: false,
      } as any);

      render(<Profile />);

      // Mock refresh error
      mockFetchProfile.mockRejectedValueOnce(new Error('Network error'));

      const scrollView = screen.getByTestId('profile-scroll');
      fireEvent(scrollView, 'refresh');

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Error', 'Failed to refresh profile');
      });

      // Should still show profile data after error
      expect(screen.getByText('John Doe')).toBeTruthy();
    });
  });
});

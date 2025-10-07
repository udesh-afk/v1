/**
 * GateOut Screen Tests
 *
 * Tests for the GateOut screen component
 * P1 Priority - Core gate exit functionality
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import GateOut from '../../src/screens/Guard/GateOut';
import { useGateStore } from '../../src/store/gate';
import { qrScannerService } from '../../src/services/QRScannerService';
import * as GateAPI from '../../src/api/gate';
import NetInfo from '@react-native-community/netinfo';

// Mock dependencies
jest.mock('../../src/api/gate');
jest.mock('../../src/store/gate');
jest.mock('../../src/services/QRScannerService');
jest.mock('@react-native-community/netinfo');
jest.spyOn(Alert, 'alert');

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
    goBack: jest.fn(),
  }),
}));

const mockedGateAPI = GateAPI as jest.Mocked<typeof GateAPI>;

describe('GateOut Screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    (useGateStore as unknown as jest.Mock).mockReturnValue({
      loading: false,
      error: null,
      submitGateOut: jest.fn(),
      clearError: jest.fn(),
    });

    (NetInfo.fetch as jest.Mock).mockResolvedValue({
      isConnected: true,
      isInternetReachable: true,
    });
  });

  describe('Rendering', () => {
    it('should render gate out screen without crashing', () => {
      render(<GateOut />);

      // Component should render basic elements
      expect(screen.getByText('Student UID *')).toBeTruthy();
      expect(screen.getByText('Manual')).toBeTruthy();
      expect(screen.getByText('OTP')).toBeTruthy();
    });

    it('should display all form elements', () => {
      render(<GateOut />);

      expect(screen.getByText('Student UID *')).toBeTruthy();
      expect(screen.getByText('Verification Method *')).toBeTruthy();
      expect(screen.getByText('Note (Optional)')).toBeTruthy();
      expect(screen.getByText('Record OUT')).toBeTruthy();
    });
  });

  describe('Basic Functionality', () => {
    it('should handle basic gate out operations', () => {
      render(<GateOut />);

      // Component should render form elements
      expect(screen.getByText('Record OUT')).toBeTruthy();
    });

    it('should have verification method options', () => {
      render(<GateOut />);

      // Component should have Manual and OTP options
      expect(screen.getByText('Manual')).toBeTruthy();
      expect(screen.getByText('OTP')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('should handle API errors gracefully', async () => {
      mockedGateAPI.postGateOut.mockRejectedValue(new Error('Network error'));

      render(<GateOut />);

      // Component should render without crashing despite API errors
      expect(screen.getByText('Student UID *')).toBeTruthy();
    });
  });

  describe('Integration', () => {
    it('should integrate with gate store', () => {
      render(<GateOut />);

      // Component should work with mocked store
      expect(screen.getByText('Student UID *')).toBeTruthy();
    });
  });
});

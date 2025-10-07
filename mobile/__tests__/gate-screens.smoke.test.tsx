import React from 'react';
import {render, fireEvent, waitFor} from '@testing-library/react-native';
import GateHome from '../src/screens/Guard/GateHome';
import GateOut from '../src/screens/Guard/GateOut';
import GateIn from '../src/screens/Guard/GateIn';
import VisitorsToday from '../src/screens/Guard/VisitorsToday';
import {useGateStore} from '../src/store/gate';
import * as GateAPI from '../src/api/gate';

// Mock navigation
const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
  }),
}));

// Mock API
jest.mock('../src/api/gate');
const mockedGateAPI = GateAPI as jest.Mocked<typeof GateAPI>;

// Mock device utils
jest.mock('../src/utils/device', () => ({
  getDeviceUuid: jest.fn(() => 'TEST-UUID'),
  getHostelId: jest.fn(() => 1),
  startHeartbeat: jest.fn(),
}));

// Mock NetInfo
jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(() => jest.fn()),
}));

describe('Gate Screens - Smoke Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useGateStore.setState({
      outpasses: [],
      visitors: [],
      loading: false,
      lastError: undefined,
      offlineQueue: [],
      isOnline: true,
    });
  });

  describe('GateHome', () => {
    it('should render without crashing', () => {
      const {getByText} = render(<GateHome />);
      expect(getByText('Guard Gate Control')).toBeTruthy();
      expect(getByText('Record OUT')).toBeTruthy();
      expect(getByText('Record IN')).toBeTruthy();
    });

    it('should display stat counts', () => {
      useGateStore.setState({
        outpasses: [{id: 1, student_id: 100, start_at: '', return_by: ''}],
        visitors: [
          {id: 1, name: 'Test Visitor', within_window: true},
          {id: 2, name: 'Test Visitor 2', within_window: false},
        ],
      });

      const {getByText} = render(<GateHome />);
      expect(getByText('1')).toBeTruthy(); // outpasses count
      expect(getByText('2')).toBeTruthy(); // visitors count
    });

    it('should navigate to GateOut when button pressed', () => {
      const {getByText} = render(<GateHome />);
      const outButton = getByText('Record OUT');
      fireEvent.press(outButton);
      expect(mockNavigate).toHaveBeenCalledWith('GateOut');
    });
  });

  describe('GateOut', () => {
    it('should render form inputs', () => {
      const {getByPlaceholderText, getByText} = render(<GateOut />);
      expect(getByPlaceholderText('Enter student UID')).toBeTruthy();
      expect(getByText('Manual')).toBeTruthy();
      expect(getByText('OTP')).toBeTruthy();
      expect(getByText('Record OUT')).toBeTruthy();
    });

    it('should call gateOut API when form submitted', async () => {
      mockedGateAPI.postGateOut.mockResolvedValue({
        id: 1,
        verified: true,
        outpass_id: 100,
      });

      const {getByPlaceholderText, getByText} = render(<GateOut />);

      const uidInput = getByPlaceholderText('Enter student UID');
      fireEvent.changeText(uidInput, 'STU123');

      const submitButton = getByText('Record OUT');
      fireEvent.press(submitButton);

      await waitFor(() => {
        expect(mockedGateAPI.postGateOut).toHaveBeenCalledWith(
          expect.objectContaining({
            student_uid: 'STU123',
            method: 'manual',
          }),
        );
      });
    });

    it('should show OTP input when method is OTP', () => {
      const {getByText, getByPlaceholderText} = render(<GateOut />);

      const otpButton = getByText('OTP');
      fireEvent.press(otpButton);

      expect(getByPlaceholderText('Enter 6-digit OTP')).toBeTruthy();
    });
  });

  describe('GateIn', () => {
    it('should render form inputs', () => {
      const {getByPlaceholderText, getByText} = render(<GateIn />);
      expect(getByPlaceholderText('Enter student UID')).toBeTruthy();
      expect(getByText('Record IN')).toBeTruthy();
    });

    it('should call gateIn API when form submitted', async () => {
      mockedGateAPI.postGateIn.mockResolvedValue({
        id: 2,
        late_minutes: 15,
      });

      const {getByPlaceholderText, getByText} = render(<GateIn />);

      const uidInput = getByPlaceholderText('Enter student UID');
      fireEvent.changeText(uidInput, 'STU456');

      const submitButton = getByText('Record IN');
      fireEvent.press(submitButton);

      await waitFor(() => {
        expect(mockedGateAPI.postGateIn).toHaveBeenCalledWith(
          expect.objectContaining({
            student_uid: 'STU456',
            method: 'manual',
          }),
        );
      });
    });
  });

  describe('VisitorsToday', () => {
    it('should render empty state when no visitors', () => {
      const {getByText} = render(<VisitorsToday />);
      expect(getByText('No visitors scheduled for today')).toBeTruthy();
    });

    it('should render visitor list with allow/deny buttons', () => {
      useGateStore.setState({
        visitors: [
          {
            id: 1,
            name: 'John Doe',
            phone: '1234567890',
            whom_to_meet: 'Student A',
            within_window: true,
          },
        ],
        visitorsWindow: {
          start: '2025-10-01T16:00:00Z',
          end: '2025-10-01T19:00:00Z',
          within_window: true,
        },
      });

      const {getByText} = render(<VisitorsToday />);
      expect(getByText('John Doe')).toBeTruthy();
      expect(getByText('Phone: 1234567890')).toBeTruthy();
      expect(getByText('Allow')).toBeTruthy();
      expect(getByText('Deny')).toBeTruthy();
    });

    it('should disable allow button when outside window', () => {
      useGateStore.setState({
        visitors: [
          {
            id: 1,
            name: 'John Doe',
            within_window: false,
          },
        ],
        visitorsWindow: {
          start: '2025-10-01T16:00:00Z',
          end: '2025-10-01T19:00:00Z',
          within_window: false,
        },
      });

      const {getByText} = render(<VisitorsToday />);
      const allowButton = getByText('Allow');
      
      // Button should be disabled (checking via disabled prop)
      expect(allowButton.parent?.parent).toHaveProperty('props.accessibilityState.disabled', true);
    });
  });
});


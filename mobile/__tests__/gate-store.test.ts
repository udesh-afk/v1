import {renderHook, act, waitFor} from '@testing-library/react-native';
import {useGateStore} from '../src/store/gate';
import * as GateAPI from '../src/api/gate';

// Mock the API module
jest.mock('../src/api/gate');
const mockedGateAPI = GateAPI as jest.Mocked<typeof GateAPI>;

// Mock NetInfo
jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(() => jest.fn()),
}));

// Mock device utils
jest.mock('../src/utils/device', () => ({
  getDeviceUuid: jest.fn(() => 'TEST-UUID'),
  getHostelId: jest.fn(() => 1),
  startHeartbeat: jest.fn(),
}));

describe('Gate Store', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset store state
    useGateStore.setState({
      outpasses: [],
      visitors: [],
      loading: false,
      lastError: undefined,
      offlineQueue: [],
      isOnline: true,
    });
  });

  describe('fetchOutpasses', () => {
    it('should fetch and store outpasses successfully', async () => {
      const mockOutpasses = [
        {
          id: 1,
          student_id: 100,
          start_at: '2025-10-01T10:00:00Z',
          return_by: '2025-10-01T18:00:00Z',
          status: 'approved',
        },
      ];

      mockedGateAPI.getOutpassesToday.mockResolvedValue(mockOutpasses);

      const {result} = renderHook(() => useGateStore());

      await act(async () => {
        await result.current.fetchOutpasses(1);
      });

      expect(result.current.outpasses).toEqual(mockOutpasses);
      expect(result.current.loading).toBe(false);
      expect(result.current.lastError).toBeUndefined();
    });

    it('should handle fetch error', async () => {
      mockedGateAPI.getOutpassesToday.mockRejectedValue({
        message: 'Network error',
      });

      const {result} = renderHook(() => useGateStore());

      await act(async () => {
        await result.current.fetchOutpasses(1);
      });

      expect(result.current.lastError).toBe('Network error');
      expect(result.current.loading).toBe(false);
    });
  });

  describe('gateOut', () => {
    it('should process OUT successfully', async () => {
      const mockResponse = {
        id: 1,
        verified: true,
        outpass_id: 100,
      };

      mockedGateAPI.postGateOut.mockResolvedValue(mockResponse);

      const {result} = renderHook(() => useGateStore());

      let response;
      await act(async () => {
        response = await result.current.gateOut({
          student_uid: 'STU123',
          method: 'otp',
        });
      });

      expect(response).toEqual(mockResponse);
      expect(mockedGateAPI.postGateOut).toHaveBeenCalledWith({
        student_uid: 'STU123',
        method: 'otp',
      });
    });

    it('should handle 422 E_OUTPASS_REQUIRED error', async () => {
      mockedGateAPI.postGateOut.mockRejectedValue({
        code: 'E_OUTPASS_REQUIRED',
        message: 'No approved out-pass found',
      });

      const {result} = renderHook(() => useGateStore());

      await expect(
        act(async () => {
          await result.current.gateOut({
            student_uid: 'STU123',
            method: 'qr',
          });
        }),
      ).rejects.toMatchObject({
        code: 'E_OUTPASS_REQUIRED',
      });

      expect(result.current.lastError).toBeTruthy(); // Just verify an error was set
    });

    it('should queue action when offline', async () => {
      const {result} = renderHook(() => useGateStore());

      // Set offline
      act(() => {
        result.current.setOnlineStatus(false);
      });

      const payload = {student_uid: 'STU123', method: 'manual' as const};

      await expect(
        act(async () => {
          await result.current.gateOut(payload);
        }),
      ).rejects.toThrow('Offline - queued for retry');

      expect(result.current.offlineQueue).toHaveLength(1);
      expect(result.current.offlineQueue[0].type).toBe('gateOut');
    });
  });

  describe('gateIn', () => {
    it('should process IN with late minutes', async () => {
      const mockResponse = {
        id: 2,
        late_minutes: 30,
      };

      mockedGateAPI.postGateIn.mockResolvedValue(mockResponse);

      const {result} = renderHook(() => useGateStore());

      let response;
      await act(async () => {
        response = await result.current.gateIn({
          student_uid: 'STU123',
          method: 'qr',
        });
      });

      expect(response).toEqual(mockResponse);
      expect(response?.late_minutes).toBe(30);
    });
  });

  describe('allowVisitor', () => {
    it('should allow visitor successfully', async () => {
      mockedGateAPI.postVisitorAllow.mockResolvedValue({ok: true});

      const {result} = renderHook(() => useGateStore());

      await act(async () => {
        await result.current.allowVisitor(123, {
          method: 'manual',
          hostel_id: 1,
        });
      });

      expect(mockedGateAPI.postVisitorAllow).toHaveBeenCalledWith(123, {
        method: 'manual',
        hostel_id: 1,
      });
    });

    it('should handle E_VISIT_WINDOW error', async () => {
      mockedGateAPI.postVisitorAllow.mockRejectedValue({
        code: 'E_VISIT_WINDOW',
        message: 'Outside visiting hours',
      });

      const {result} = renderHook(() => useGateStore());

      await expect(
        act(async () => {
          await result.current.allowVisitor(123, {method: 'manual'});
        }),
      ).rejects.toMatchObject({
        code: 'E_VISIT_WINDOW',
      });
    });
  });

  describe('offline queue', () => {
    it('should retry queued actions when coming back online', async () => {
      const {result} = renderHook(() => useGateStore());

      // Go offline and queue an action
      act(() => {
        result.current.setOnlineStatus(false);
      });

      await expect(
        act(async () => {
          await result.current.gateOut({
            student_uid: 'STU123',
            method: 'manual',
          });
        }),
      ).rejects.toThrow('Offline');

      expect(result.current.offlineQueue).toHaveLength(1);

      // Mock successful retry
      mockedGateAPI.postGateOut.mockResolvedValue({
        id: 1,
        verified: false,
      });

      // Come back online
      await act(async () => {
        result.current.setOnlineStatus(true);
      });

      // Queue should be empty after successful retry
      await waitFor(() => {
        expect(result.current.offlineQueue).toHaveLength(0);
      });
    });
  });
});


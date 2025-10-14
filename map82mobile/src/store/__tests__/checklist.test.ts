/**
 * Checklist Store Tests
 * 
 * Tests for checklist state management and offline queue
 */

import { renderHook, act, waitFor } from '@testing-library/react-native';
import { useChecklistStore } from '../checklist';
import * as checklistApi from '../../api/checklist';

// Mock API
jest.mock('../../api/checklist');
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(),
  getItem: jest.fn(),
  removeItem: jest.fn(),
}));

const mockChecklists = [
  {
    id: 1,
    tenant_id: 'tenant-1',
    template_id: 1,
    date: '2025-10-12',
    shift: 'Morning',
    role: 'Guard',
    assignee_user_id: 1,
    status: 'Pending' as const,
    total_tasks: 5,
    completed_tasks: 2,
    items: [
      {
        id: 1,
        tenant_id: 'tenant-1',
        instance_id: 1,
        code: 'CHECK_DOORS',
        label: 'Check all doors',
        state: 'Done' as const,
        created_at: '2025-10-12T08:00:00Z',
        updated_at: '2025-10-12T08:30:00Z',
      },
      {
        id: 2,
        tenant_id: 'tenant-1',
        instance_id: 1,
        code: 'CHECK_FIRE',
        label: 'Check fire extinguishers',
        state: 'Pending' as const,
        created_at: '2025-10-12T08:00:00Z',
        updated_at: '2025-10-12T08:00:00Z',
      },
    ],
    created_at: '2025-10-12T08:00:00Z',
    updated_at: '2025-10-12T08:30:00Z',
  },
];

describe('useChecklistStore', () => {
  beforeEach(() => {
    // Reset store before each test
    const { result } = renderHook(() => useChecklistStore());
    act(() => {
      result.current.reset();
    });

    jest.clearAllMocks();
  });

  describe('fetchToday', () => {
    it('should fetch and store today\'s checklists', async () => {
      const mockedGetToday = jest.mocked(checklistApi.getTodayChecklists);
      mockedGetToday.mockResolvedValue(mockChecklists);

      const { result } = renderHook(() => useChecklistStore());

      await act(async () => {
        await result.current.fetchToday('token-123');
      });

      expect(mockedGetToday).toHaveBeenCalledWith('token-123', undefined);
      expect(result.current.checklists).toEqual(mockChecklists);
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBeNull();
    });

    it('should handle errors when fetching fails', async () => {
      const mockedGetToday = jest.mocked(checklistApi.getTodayChecklists);
      mockedGetToday.mockRejectedValue({
        response: { data: { message: 'Network error' } },
      });

      const { result } = renderHook(() => useChecklistStore());

      await act(async () => {
        await result.current.fetchToday('token-123');
      });

      expect(result.current.checklists).toEqual([]);
      expect(result.current.error).toBe('Network error');
      expect(result.current.loading).toBe(false);
    });

    it('should filter by shift when provided', async () => {
      const mockedGetToday = jest.mocked(checklistApi.getTodayChecklists);
      mockedGetToday.mockResolvedValue(mockChecklists);

      const { result } = renderHook(() => useChecklistStore());

      await act(async () => {
        await result.current.fetchToday('token-123', 'Morning');
      });

      expect(mockedGetToday).toHaveBeenCalledWith('token-123', 'Morning');
    });
  });

  describe('markItem', () => {
    it('should optimistically update item state', async () => {
      const mockedMarkItem = jest.mocked(checklistApi.markChecklistItem);
      mockedMarkItem.mockResolvedValue({ status: 'ok', completed_tasks: 3 });

      const { result } = renderHook(() => useChecklistStore());

      // Set initial state
      act(() => {
        result.current.checklists = mockChecklists;
      });

      await act(async () => {
        await result.current.markItem('token-123', 1, 'CHECK_FIRE', 'Done', 'All good');
      });

      // Check optimistic update
      const updatedChecklist = result.current.checklists[0];
      const updatedItem = updatedChecklist.items.find((i) => i.code === 'CHECK_FIRE');

      expect(updatedItem?.state).toBe('Done');
      expect(updatedItem?.comment).toBe('All good');
      expect(mockedMarkItem).toHaveBeenCalledWith('token-123', 1, 'CHECK_FIRE', {
        state: 'Done',
        comment: 'All good',
        photo_urls: undefined,
      });
    });

    it('should queue failed mark attempts for offline sync', async () => {
      const mockedMarkItem = jest.mocked(checklistApi.markChecklistItem);
      mockedMarkItem.mockRejectedValue(new Error('Network error'));

      const { result } = renderHook(() => useChecklistStore());

      act(() => {
        result.current.checklists = mockChecklists;
      });

      await act(async () => {
        await result.current.markItem('token-123', 1, 'CHECK_FIRE', 'Done');
      });

      // Item should still be updated optimistically
      const updatedItem = result.current.checklists[0].items.find(
        (i) => i.code === 'CHECK_FIRE'
      );
      expect(updatedItem?.state).toBe('Done');

      // Should be added to offline queue
      expect(result.current.offlineQueue.length).toBeGreaterThan(0);
      expect(result.current.offlineQueue[0].type).toBe('mark_item');
    });
  });

  describe('submit', () => {
    it('should submit checklist successfully', async () => {
      const mockedSubmit = jest.mocked(checklistApi.submitChecklist);
      const submittedChecklist = {
        ...mockChecklists[0],
        status: 'Submitted' as const,
        submitted_at: '2025-10-12T10:00:00Z',
      };
      mockedSubmit.mockResolvedValue(submittedChecklist);

      const { result } = renderHook(() => useChecklistStore());

      act(() => {
        result.current.checklists = mockChecklists;
      });

      await act(async () => {
        await result.current.submit('token-123', 1);
      });

      expect(mockedSubmit).toHaveBeenCalledWith('token-123', 1);
      expect(result.current.checklists[0].status).toBe('Submitted');
    });

    it('should queue failed submissions for offline sync', async () => {
      const mockedSubmit = jest.mocked(checklistApi.submitChecklist);
      mockedSubmit.mockRejectedValue(new Error('Network error'));

      const { result } = renderHook(() => useChecklistStore());

      act(() => {
        result.current.checklists = mockChecklists;
      });

      await act(async () => {
        await result.current.submit('token-123', 1);
      });

      // Should be optimistically updated
      expect(result.current.checklists[0].status).toBe('Submitted');

      // Should be added to offline queue
      expect(result.current.offlineQueue.length).toBeGreaterThan(0);
      expect(result.current.offlineQueue[0].type).toBe('submit');
    });
  });

  describe('syncOfflineQueue', () => {
    it('should sync queued actions when online', async () => {
      const mockedMarkItem = jest.mocked(checklistApi.markChecklistItem);
      mockedMarkItem.mockResolvedValue({ status: 'ok', completed_tasks: 1 });

      const { result } = renderHook(() => useChecklistStore());

      // Add item to queue
      act(() => {
        result.current.offlineQueue = [
          {
            id: 'action-1',
            type: 'mark_item',
            instanceId: 1,
            itemCode: 'CHECK_FIRE',
            payload: { state: 'Done' },
            timestamp: Date.now(),
            retries: 0,
          },
        ];
      });

      await act(async () => {
        await result.current.syncOfflineQueue('token-123');
      });

      expect(mockedMarkItem).toHaveBeenCalled();
      expect(result.current.offlineQueue).toHaveLength(0);
    });

    it('should retry failed actions up to 3 times', async () => {
      const mockedMarkItem = jest.mocked(checklistApi.markChecklistItem);
      mockedMarkItem.mockRejectedValue(new Error('Network error'));

      const { result } = renderHook(() => useChecklistStore());

      act(() => {
        result.current.offlineQueue = [
          {
            id: 'action-1',
            type: 'mark_item',
            instanceId: 1,
            itemCode: 'CHECK_FIRE',
            payload: { state: 'Done' },
            timestamp: Date.now(),
            retries: 0,
          },
        ];
      });

      await act(async () => {
        await result.current.syncOfflineQueue('token-123');
      });

      // Should keep in queue with increased retry count
      expect(result.current.offlineQueue).toHaveLength(1);
      expect(result.current.offlineQueue[0].retries).toBe(1);
    });
  });

  describe('helpers', () => {
    it('getPendingChecklistCount should count pending checklists', () => {
      const { getPendingChecklistCount } = require('../checklist');
      const count = getPendingChecklistCount(mockChecklists);
      expect(count).toBe(1);
    });

    it('getSentBackChecklistCount should count sent-back checklists', () => {
      const { getSentBackChecklistCount } = require('../checklist');
      const sentBackChecklists = [
        { ...mockChecklists[0], status: 'SentBack' as const },
      ];
      const count = getSentBackChecklistCount(sentBackChecklists);
      expect(count).toBe(1);
    });
  });
});





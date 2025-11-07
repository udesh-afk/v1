import { act } from '@testing-library/react-native';
import { useOutPassStore } from '../../src/store/outpass';

const mockFetch = jest.fn();
const mockCreate = jest.fn();

jest.mock('../../src/api/outpass', () => ({
  fetchOutPasses: () => mockFetch(),
  createOutPass: (...args: unknown[]) => mockCreate(...args),
}));

describe('useOutPassStore', () => {
  beforeEach(() => {
    useOutPassStore.setState({ outpasses: [], loading: false, error: undefined, pendingSync: 0 });
    mockFetch.mockReset();
    mockCreate.mockReset();
  });

  it('fetches out passes', async () => {
    mockFetch.mockResolvedValue({
      data: [
        {
          id: '1',
          tenant_id: '1',
          student_id: '1',
          hostel_id: '1',
          reason: 'normal',
          overnight: false,
          status: 'pending',
          requested_at: new Date().toISOString(),
          decided_at: null,
          valid_until: new Date().toISOString(),
        },
      ],
    });

    await act(async () => {
      await useOutPassStore.getState().fetchAll();
    });

    expect(useOutPassStore.getState().outpasses).toHaveLength(1);
  });
});

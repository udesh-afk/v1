export const track = jest.fn();
export const identify = jest.fn();

export const createClient = jest.fn(() => ({
  track,
  identify,
}));


/**
 * @format
 */

import React from 'react';
import { render } from '@testing-library/react-native';
import App from '../App';

// Mock the App's dependencies
jest.mock('../src/store/auth', () => ({
  useAuthStore: jest.fn(() => ({
    token: null,
    role: null,
    user: null,
    bootstrap: jest.fn(),
  })),
}));

test('renders correctly', () => {
  // Simple smoke test - just verify it doesn't crash
  const { toJSON } = render(<App />);
  expect(toJSON()).toBeTruthy();
});

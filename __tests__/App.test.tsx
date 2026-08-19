/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import SplashScreen from '../src/app/splash/index';
import { ThemeProvider } from '../src/theme';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
  useLocalSearchParams: () => ({}),
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
}));

jest.mock('../src/utils/notifications', () => ({
  initOneSignal: jest.fn(),
  setOneSignalUserId: jest.fn(),
}));

jest.mock('../src/api/client', () => ({
  apiRequest: jest.fn().mockResolvedValue({ success: false }),
}));

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(
      <ThemeProvider>
        <SplashScreen />
      </ThemeProvider>
    );
  });
});
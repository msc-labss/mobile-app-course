import { jest } from '@jest/globals';

// In-memory AsyncStorage for tests; the mock ships with the package.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

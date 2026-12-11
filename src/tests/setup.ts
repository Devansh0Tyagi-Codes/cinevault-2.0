import '@testing-library/jest-dom';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

// Mock window.scrollTo for jsdom environment
if (typeof window !== 'undefined') {
  window.scrollTo = vi.fn();
}

// Automatically unmount and cleanup DOM after the test is finished
afterEach(() => {
  cleanup();
});

import { cleanup, renderHook, waitFor, act } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useNativeTopInset } from './useNativeTopInset';
import { nativeTopInset } from './nativeInsets';
vi.mock('./nativeInsets', () => ({ nativeTopInset: vi.fn() }));
afterEach(() => { cleanup(); vi.resetAllMocks(); });
it('does not call a native bridge for browser browsing', () => {
  expect(renderHook(() => useNativeTopInset(false)).result.current).toBe(0);
  expect(nativeTopInset).not.toHaveBeenCalled();
});
it('refreshes native geometry after resize and stops listening after unmount', async () => {
  vi.mocked(nativeTopInset).mockResolvedValue(32);
  const { result, unmount } = renderHook(() => useNativeTopInset(true));
  await waitFor(() => expect(result.current).toBe(32));
  expect(document.documentElement.style.getPropertyValue('--dusk-native-top-inset')).toBe('32px');
  vi.mocked(nativeTopInset).mockResolvedValue(20);
  act(() => window.dispatchEvent(new Event('resize')));
  await waitFor(() => expect(result.current).toBe(20));
  unmount(); const calls = vi.mocked(nativeTopInset).mock.calls.length;
  expect(document.documentElement.style.getPropertyValue('--dusk-native-top-inset')).toBe('');
  window.dispatchEvent(new Event('resize')); expect(nativeTopInset).toHaveBeenCalledTimes(calls);
});
it('keeps the CSS safe-area fallback when the native bridge is unavailable', async () => {
  vi.mocked(nativeTopInset).mockRejectedValue(new Error('Synthetic unavailable bridge'));
  const { result } = renderHook(() => useNativeTopInset(true));
  await waitFor(() => expect(nativeTopInset).toHaveBeenCalled()); expect(result.current).toBe(0);
});

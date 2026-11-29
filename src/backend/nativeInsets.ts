import { registerPlugin } from '@capacitor/core';

const insets = registerPlugin<{ getInsets(): Promise<{ top: number }> }>('DuskSystemInsets');

/** Android returns display pixels divided by density, matching this WebView's CSS pixels. */
export async function nativeTopInset(): Promise<number> {
  const { top } = await insets.getInsets();
  if (!Number.isFinite(top) || top < 0 || top > 200) throw new Error('Invalid window inset');
  return top;
}

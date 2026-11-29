import { useEffect, useState } from 'react';
import { nativeTopInset } from './nativeInsets';

export function useNativeTopInset(native: boolean) {
  const [top, setTop] = useState(0);
  useEffect(() => {
    if (!native) return;
    let alive = true;
    let generation = 0;
    const style = document.documentElement.style;
    const previous = style.getPropertyValue('--dusk-native-top-inset');
    const priority = style.getPropertyPriority('--dusk-native-top-inset');
    const refresh = () => {
      const request = ++generation;
      void nativeTopInset().then(value => {
        if (alive && request === generation) {
          style.setProperty('--dusk-native-top-inset', `${value}px`);
          setTop(value);
        }
      }).catch(() => {
        // CSS env() remains the fallback. Never change system bars, viewport scale, or Maps layout.
      });
    };
    refresh();
    const firstLayout = window.setTimeout(refresh, 250);
    window.addEventListener('resize', refresh);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      alive = false; ++generation; window.clearTimeout(firstLayout);
      window.removeEventListener('resize', refresh); window.removeEventListener('focus', refresh); document.removeEventListener('visibilitychange', refresh);
      if (previous) style.setProperty('--dusk-native-top-inset', previous, priority);
      else style.removeProperty('--dusk-native-top-inset');
    };
  }, [native]);
  return top;
}

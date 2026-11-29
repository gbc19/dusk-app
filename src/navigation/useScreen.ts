import { useCallback, useEffect, useState } from "react";
export type Screen = "discover" | "map" | "saved";
function currentScreen(): Screen {
  const hash = window.location.hash.slice(1);
  return hash === "map" || hash === "saved" ? hash : "discover";
}
/** Native, shareable destinations without a router dependency or server rewrites. */
export function useScreen() {
  const [screen, setScreen] = useState<Screen>(currentScreen);
  useEffect(() => {
    if (!Number.isInteger(window.history.state?.duskIndex)) window.history.replaceState({ duskIndex: 0 }, '', window.location.href);
    const sync = () => setScreen(currentScreen());
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);
  const navigate = useCallback((next: Screen) => {
    if (currentScreen() === next) {
      window.scrollTo(0, 0);
      return;
    }
    window.history.pushState({ duskIndex: (window.history.state?.duskIndex ?? 0) + 1 }, "", `#${next}`);
    setScreen(next);
  }, []);
  const back = useCallback(() => {
    if (window.history.state?.duskIndex > 0) { window.history.back(); return true; }
    if (currentScreen() !== 'discover') {
      window.history.replaceState({ duskIndex: 0 }, '', '#discover'); setScreen('discover'); return true;
    }
    return false;
  }, []);
  return { screen, navigate, back };
}

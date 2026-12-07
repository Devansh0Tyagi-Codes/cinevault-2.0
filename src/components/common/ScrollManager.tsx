import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// Disable native browser scroll restoration immediately before React paints
if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

let previousRoutePathname: string | null = null;

/**
 * Returns true if the immediately preceding in-app route was the Discovery homepage (`/`),
 * allowing "BACK TO DISCOVERY" buttons to step back via history (-1) and restore scroll.
 */
export function didComeFromDiscovery(): boolean {
  return (
    previousRoutePathname === '/' &&
    typeof window !== 'undefined' &&
    Boolean(window.history.state && window.history.state.idx > 0)
  );
}

/**
 * Route-aware scroll orchestration:
 * 1. Opening a detail route (or any PUSH / REPLACE navigation) synchronously resets scroll to (0, 0) before paint.
 * 2. Direct URL access and hard page reloads always start at (0, 0) (never clamping into skeleton mid-page positions).
 * 3. Browser Back / Forward (POP navigation) within the session restores the prior route's exact scroll offset.
 * 4. Hash links targeting `/` sections (e.g. `/#trending` from a detail page) smoothly scroll to the section once ready.
 */
export default function ScrollManager() {
  const location = useLocation();
  const navType = useNavigationType();

  const scrollPositions = useRef<Map<string, number>>(new Map());
  const prevRouteRef = useRef<{ key: string; pathname: string }>({
    key: location.key,
    pathname: location.pathname,
  });
  const isTransitioningRef = useRef<boolean>(false);

  // Capture outgoing route scroll position BEFORE React mutates the DOM and shrinks document height
  if (prevRouteRef.current.key !== location.key) {
    const outgoing = prevRouteRef.current;
    previousRoutePathname = outgoing.pathname;
    if (typeof window !== 'undefined' && !isTransitioningRef.current) {
      scrollPositions.current.set(outgoing.key, window.scrollY);
    }
    isTransitioningRef.current = true;
    prevRouteRef.current = { key: location.key, pathname: location.pathname };
  }

  // Record active route scroll position continuously while user scrolls
  useEffect(() => {
    const handleScroll = () => {
      if (isTransitioningRef.current) return;
      scrollPositions.current.set(location.key, window.scrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [location.key]);

  // Synchronously adjust scroll before browser paint on every route transition or initial load
  useLayoutEffect(() => {
    const releaseLock = () => {
      requestAnimationFrame(() => {
        isTransitioningRef.current = false;
      });
    };

    // Hash anchor navigation (e.g. clicking Navbar "Trending" from a detail page -> /#trending)
    if (location.pathname === '/' && location.hash) {
      const targetId = location.hash.slice(1);
      const scrollToAnchor = () => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return true;
        }
        return false;
      };

      if (!scrollToAnchor()) {
        const rafId = requestAnimationFrame(() => {
          scrollToAnchor();
        });
        releaseLock();
        return () => cancelAnimationFrame(rafId);
      }

      releaseLock();
      return;
    }

    if (navType === 'POP' && scrollPositions.current.has(location.key)) {
      // In-session Back / Forward: restore exact recorded scroll offset for this history entry
      const savedY = scrollPositions.current.get(location.key) ?? 0;

      if (savedY <= 0) {
        window.scrollTo(0, 0);
        releaseLock();
        return;
      }

      window.scrollTo(0, savedY);

      // If async feeds haven't expanded document height yet, finish restoring once content grows
      const canReachTarget = () =>
        document.documentElement.scrollHeight >= savedY + window.innerHeight - 2;

      if (canReachTarget()) {
        const rafId = requestAnimationFrame(() => {
          window.scrollTo(0, savedY);
          isTransitioningRef.current = false;
        });
        return () => cancelAnimationFrame(rafId);
      }

      let observer: ResizeObserver | null = null;
      let stopped = false;

      const cancelOnUserInput = () => {
        stopped = true;
        observer?.disconnect();
        isTransitioningRef.current = false;
      };

      window.addEventListener('wheel', cancelOnUserInput, { once: true, passive: true });
      window.addEventListener('touchstart', cancelOnUserInput, { once: true, passive: true });

      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(() => {
          if (stopped) return;
          window.scrollTo(0, savedY);
          if (canReachTarget()) {
            observer?.disconnect();
            isTransitioningRef.current = false;
          }
        });
        observer.observe(document.body);
      }

      const timer = setTimeout(() => {
        if (!stopped) {
          window.scrollTo(0, savedY);
        }
        observer?.disconnect();
        isTransitioningRef.current = false;
      }, 1000);

      return () => {
        stopped = true;
        observer?.disconnect();
        clearTimeout(timer);
        window.removeEventListener('wheel', cancelOnUserInput);
        window.removeEventListener('touchstart', cancelOnUserInput);
      };
    }

    // All new routes (PUSH, REPLACE) as well as direct URL loads / hard reloads:
    // Force immediate synchronous scroll to top (0, 0) before browser paint
    window.scrollTo(0, 0);
    scrollPositions.current.set(location.key, 0);

    const rafId = requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      isTransitioningRef.current = false;
    });

    return () => cancelAnimationFrame(rafId);
  }, [location.key, location.pathname, location.hash, navType]);

  return null;
}

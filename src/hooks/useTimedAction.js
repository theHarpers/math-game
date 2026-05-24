import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Returns [active, trigger] — sets active to true for `ms` then auto-resets.
 * Cleans up timer on unmount.
 */
export function useTimedAction(ms) {
  const [active, setActive] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const trigger = useCallback(() => {
    window.clearTimeout(timer.current);
    setActive(true);
    timer.current = window.setTimeout(() => setActive(false), ms);
  }, [ms]);

  return [active, trigger];
}

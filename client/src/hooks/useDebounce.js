import { useRef, useCallback, useEffect } from 'react';

export function useDebouncedCallback(fn, delay = 300) {
  const timeoutRef = useRef(null);
  const fnRef = useRef(fn);

  // Keep fn ref updated
  useEffect(() => { fnRef.current = fn; }, [fn]);

  // Cleanup on unmount
  useEffect(() => () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); }, []);

  return useCallback((...args) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => fnRef.current(...args), delay);
  }, [delay]);
}

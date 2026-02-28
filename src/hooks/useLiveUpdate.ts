import { useEffect, useRef } from 'react';

/**
 * Runs a callback on an interval.
 * Cleans up on unmount automatically.
 * The callback is kept fresh via a ref to avoid stale closures.
 */
export const useLiveUpdate = (callback: () => void, intervalMs: number = 5000) => {
    const callbackRef = useRef(callback);

    // Keep the ref up to date without re-subscribing
    useEffect(() => {
        callbackRef.current = callback;
    }, [callback]);

    useEffect(() => {
        const id = setInterval(() => {
            callbackRef.current();
        }, intervalMs);

        return () => clearInterval(id);
    }, [intervalMs]);
};

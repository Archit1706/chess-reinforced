'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Loaded } from '@/lib/load';

/**
 * Run a loader on mount, and again whenever it changes or `retry` is called.
 * `load` must be stable (a module function, or wrapped in `useCallback`).
 */
export function useLoad<T>(load: () => Promise<Loaded<T>>) {
  const [state, setState] = useState<Loaded<T> | { status: 'loading' }>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });
    load().then((result) => {
      if (active) setState(result);
    });
    return () => {
      active = false;
    };
  }, [load, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  /** Edit loaded data locally, after saving a change. */
  const update = useCallback((change: (data: T) => T) => {
    setState((current) =>
      current.status === 'ok' ? { status: 'ok', data: change(current.data) } : current
    );
  }, []);

  return { state, retry, update };
}

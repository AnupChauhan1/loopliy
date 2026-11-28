'use client';

import { useEffect } from 'react';

/**
 * Development-only guard: Firestore WebChannel / fetch streams abort with
 * `AbortError: signal is aborted without reason` during unmounts and route
 * changes. These are benign — swallow them so the Next.js error badge
 * doesn't count them as runtime issues.
 */
export function AbortErrorGuard() {
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return;
    const onRejection = (e: PromiseRejectionEvent) => {
      const r: any = e.reason;
      if (r?.name === 'AbortError' || /aborted/i.test(r?.message ?? '')) {
        e.preventDefault();
      }
    };
    const onError = (e: ErrorEvent) => {
      if (e.error?.name === 'AbortError' || /aborted without reason/i.test(e.message ?? '')) {
        e.preventDefault();
      }
    };
    window.addEventListener('unhandledrejection', onRejection);
    window.addEventListener('error', onError);
    return () => {
      window.removeEventListener('unhandledrejection', onRejection);
      window.removeEventListener('error', onError);
    };
  }, []);
  return null;
}

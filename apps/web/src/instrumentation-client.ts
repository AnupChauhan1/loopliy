// Client instrumentation — runs before hydration and before any Firebase
// import, so these patches are in place before WebChannel fetch streams can
// abort with a bare AbortError during Strict Mode double-mounts / navigation.

if (typeof window !== 'undefined') {
  // 1. Ensure abort() always passes a benign reason instead of undefined,
  //    so rejections carry 'COMPONENT_UNMOUNT_ABORT' rather than a raw
  //    AbortError("signal is aborted without reason").
  const origAbort = AbortController.prototype.abort;
  AbortController.prototype.abort = function (reason?: unknown) {
    return origAbort.call(this, reason ?? 'COMPONENT_UNMOUNT_ABORT');
  };

  // 2. Intercept unhandled rejections in the CAPTURE phase so benign abort
  //    signals are suppressed before the Next.js dev overlay sees them.
  window.addEventListener(
    'unhandledrejection',
    (event) => {
      const err: any = event.reason;
      const msg = typeof err === 'string' ? err : err?.message || '';
      if (
        err === 'COMPONENT_UNMOUNT_ABORT' ||
        err?.name === 'AbortError' ||
        msg.includes('signal is aborted without reason') ||
        msg.includes('The user aborted a request')
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    true,
  );

  // 3. Same suppression for synchronous error events.
  window.addEventListener(
    'error',
    (event) => {
      const err: any = (event as any).error;
      const msg = event.message ?? '';
      if (
        err === 'COMPONENT_UNMOUNT_ABORT' ||
        err?.name === 'AbortError' ||
        msg.includes('signal is aborted without reason') ||
        msg.includes('The user aborted a request')
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    true,
  );
}

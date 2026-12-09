/**
 * @file toast.service.js
 * @module Components/Toast
 * @description Tiny emitter between non-React code (the backup service) and
 * the single ToastHost mounted in the app.
 */

let listener = null;

/** Shows a message; ignored while no host is mounted. */
export const showToast = message => listener?.({ message });

/** Used by ToastHost only. Returns the unsubscribe function. */
export const subscribeToast = next => {
  listener = next;
  return () => {
    if (listener === next) {
      listener = null;
    }
  };
};

/**
 * Human-readable messages for Firebase Auth error codes.
 */

const MESSAGES = {
  'auth/email-already-in-use':
    'This email is already registered. Sign in instead.',
  'auth/invalid-email': 'That email address is not valid.',
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/wrong-password': 'Wrong email or password.',
  'auth/user-not-found': 'Wrong email or password.',
  'auth/missing-password': 'Enter your password.',
  'auth/weak-password': 'Use a password with at least 6 characters.',
  'auth/too-many-requests': 'Too many attempts. Wait a moment and try again.',
  'auth/network-request-failed':
    'Network error. Check your connection and try again.',
  'auth/popup-blocked':
    'The sign-in window was blocked. Allow pop-ups and try again.',
  'auth/unauthorized-domain':
    'Google sign-in is not enabled for this domain yet. Add it under Firebase Authentication > Settings > Authorized domains.',
  'auth/operation-not-allowed':
    'This sign-in method is not enabled for the project.',
};

// The user closed the Google window themselves; not worth an error banner.
const SILENT = new Set([
  'auth/popup-closed-by-user',
  'auth/cancelled-popup-request',
]);

/** @returns {string} message to show, or '' when nothing should be shown */
export const authErrorMessage = (error) => {
  if (SILENT.has(error?.code)) return '';
  return MESSAGES[error?.code] || 'Something went wrong. Please try again.';
};

import { describe, expect, it } from 'vitest';
import { authErrorMessage } from './authErrors.js';

describe('authErrorMessage', () => {
  it('explains common Firebase Auth errors', () => {
    expect(authErrorMessage({ code: 'auth/email-already-in-use' })).toMatch(
      /already registered/
    );
    expect(authErrorMessage({ code: 'auth/invalid-credential' })).toBe(
      'Wrong email or password.'
    );
  });

  it('does not reveal whether an email exists on failed sign-in', () => {
    expect(authErrorMessage({ code: 'auth/user-not-found' })).toBe(
      authErrorMessage({ code: 'auth/wrong-password' })
    );
  });

  it('stays silent when the user closes the Google window', () => {
    expect(authErrorMessage({ code: 'auth/popup-closed-by-user' })).toBe('');
  });

  it('falls back to a generic message without leaking internals', () => {
    expect(
      authErrorMessage({ code: 'auth/internal-error', message: 'stack...' })
    ).toBe('Something went wrong. Please try again.');
    expect(authErrorMessage(undefined)).toBe(
      'Something went wrong. Please try again.'
    );
  });
});

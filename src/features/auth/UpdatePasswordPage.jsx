/**
 * Shown after the user follows a password-reset email link. Supabase signs
 * them in with a recovery session; this form sets the new password.
 */

import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient.js';
import { useTheme } from '../../theme/ThemeContext.jsx';
import BrandMark from '../../components/BrandMark.jsx';

// Matches Supabase Auth's default minimum password length.
const MIN_PASSWORD_LENGTH = 6;

const UpdatePasswordPage = ({ onDone }) => {
  const { theme, isDark } = useTheme();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirm) {
      setError('The passwords do not match.');
      return;
    }
    setSaving(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (err) {
      setError(err.message);
      return;
    }
    onDone();
  };

  const inputClass = `w-full px-4 py-3 rounded-2xl border-2 bg-transparent focus:outline-none focus:border-accent-main ${
    isDark ? 'border-white/15' : 'border-accent-main/25'
  }`;

  return (
    <main
      className="min-h-screen flex items-center justify-center p-6"
      style={{ backgroundColor: theme.background, color: theme.text }}
    >
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-5">
        <BrandMark size={56} />
        <h1 className="text-3xl font-black">Set a new password</h1>
        <label className="block space-y-2">
          <span className="text-sm font-semibold">New password</span>
          <input
            type="password"
            autoComplete="new-password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block space-y-2">
          <span className="text-sm font-semibold">Confirm password</span>
          <input
            type="password"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className={inputClass}
          />
        </label>
        {error && (
          <p role="alert" className="text-sm font-semibold text-red-500">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 rounded-2xl font-bold text-white bg-accent-main hover:bg-accent-dark disabled:opacity-60 transition-colors"
        >
          {saving ? 'Saving…' : 'Update password'}
        </button>
      </form>
    </main>
  );
};

export default UpdatePasswordPage;

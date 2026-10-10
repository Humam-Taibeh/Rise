/**
 * Shown instead of the app when the Supabase env vars are missing, so a
 * fresh clone explains itself instead of crashing on a blank page.
 */

const SetupRequired = () => (
  <main className="min-h-screen flex items-center justify-center p-6 bg-black text-white">
    <div className="max-w-lg space-y-4">
      <h1 className="text-2xl font-bold">Supabase is not configured</h1>
      <p className="text-gray-300">
        Copy <code className="px-1 rounded bg-white/10">.env.example</code> to{' '}
        <code className="px-1 rounded bg-white/10">.env</code>, fill in{' '}
        <code className="px-1 rounded bg-white/10">VITE_SUPABASE_URL</code> and{' '}
        <code className="px-1 rounded bg-white/10">VITE_SUPABASE_ANON_KEY</code>
        , then restart the dev server.
      </p>
      <p className="text-gray-400 text-sm">
        See the README for the full setup steps.
      </p>
    </div>
  </main>
);

export default SetupRequired;

/**
 * Shown instead of the app when the Firebase env vars are missing, so a
 * fresh clone explains itself instead of crashing on a blank page.
 */

const Code = ({ children }) => (
  <code className="px-1 rounded bg-white/10">{children}</code>
);

const SetupRequired = () => (
  <main className="min-h-screen flex items-center justify-center p-6 bg-black text-white">
    <div className="max-w-lg space-y-4">
      <h1 className="text-2xl font-bold">Firebase is not configured</h1>
      <p className="text-gray-300">
        Copy <Code>.env.example</Code> to <Code>.env</Code>, fill in the{' '}
        <Code>VITE_FIREBASE_*</Code> values from your Firebase project, then
        restart the dev server.
      </p>
      <p className="text-gray-300">
        To try the app without a Firebase project, run{' '}
        <Code>npm run dev:local</Code> instead.
      </p>
      <p className="text-gray-400 text-sm">
        See the README for the full setup steps.
      </p>
    </div>
  </main>
);

export default SetupRequired;

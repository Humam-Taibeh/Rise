import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { isSupabaseConfigured, supabase } from './lib/supabaseClient.js';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import SetupRequired from './components/SetupRequired.jsx';
import { ThemeProvider } from './theme/ThemeContext.jsx';
import AuthPage from './features/auth/AuthPage.jsx';
import UpdatePasswordPage from './features/auth/UpdatePasswordPage.jsx';
import DashboardPage from './features/dashboard/DashboardPage.jsx';

const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.4, ease: 'easeInOut' },
  style: { width: '100%', height: '100%' },
};

function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [recoveringPassword, setRecoveringPassword] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;

    // Auth events (initial session, token refresh, ...) each carry a new user
    // object. Keep the previous one while the id is unchanged so data hooks
    // keyed on the user do not refetch.
    const applySession = (session) => {
      const next = session?.user ?? null;
      setUser((prev) => (prev?.id === next?.id ? prev : next));
      setAuthReady(true);
    };

    supabase.auth.getSession().then(({ data }) => applySession(data.session));

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') setRecoveringPassword(true);
      applySession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (!isSupabaseConfigured) return <SetupRequired />;

  let screen = null;
  if (authReady) {
    if (recoveringPassword && user) {
      screen = (
        <motion.div key="recover" {...fade}>
          <UpdatePasswordPage onDone={() => setRecoveringPassword(false)} />
        </motion.div>
      );
    } else if (user) {
      screen = (
        <motion.div key={`dashboard-${user.id}`} {...fade}>
          <DashboardPage user={user} />
        </motion.div>
      );
    } else {
      screen = (
        <motion.div key="auth" {...fade}>
          <AuthPage />
        </motion.div>
      );
    }
  }

  return (
    <ThemeProvider>
      <ErrorBoundary>
        <AnimatePresence mode="wait">{screen}</AnimatePresence>
      </ErrorBoundary>
    </ThemeProvider>
  );
}

export default App;

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, isFirebaseConfigured } from './lib/firebase.js';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import SetupRequired from './components/SetupRequired.jsx';
import { ThemeProvider } from './theme/ThemeContext.jsx';
import AuthPage from './features/auth/AuthPage.jsx';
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

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined;
    // Token refreshes re-emit the same user; keep the previous object while
    // the uid is unchanged so data hooks keyed on the user do not refetch.
    return onAuthStateChanged(auth, (next) => {
      setUser((prev) => (prev?.uid === next?.uid ? prev : next));
      setAuthReady(true);
    });
  }, []);

  if (!isFirebaseConfigured) return <SetupRequired />;

  let screen = null;
  if (authReady) {
    screen = user ? (
      <motion.div key={`dashboard-${user.uid}`} {...fade}>
        <DashboardPage user={user} />
      </motion.div>
    ) : (
      <motion.div key="auth" {...fade}>
        <AuthPage />
      </motion.div>
    );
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

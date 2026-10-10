/**
 * Main signed-in screen: header, task grid, filters, analytics and the
 * settings / streak / add-task dialogs.
 */

import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../../lib/firebase.js';
import { clearSettings } from '../../lib/storage.js';
import { APP_INFO } from '../../config/app.js';
import { getGreetingPhrase } from '../../i18n/translations.js';
import { useTheme } from '../../theme/ThemeContext.jsx';
import ParticlesBackground from '../../components/ParticlesBackground.jsx';
import DashboardHeader from './DashboardHeader.jsx';
import { getUISizes } from './uiSizes.js';
import TaskGrid from '../tasks/TaskGrid.jsx';
import TaskFilters from '../tasks/TaskFilters.jsx';
import AddTaskModal from '../tasks/AddTaskModal.jsx';
import TaskAnalyticsDashboard from '../tasks/TaskAnalyticsDashboard.jsx';
import { useTasks } from '../tasks/useTasks.js';
import {
  EMPTY_FILTERS,
  filterTasks,
  hasActiveFilters,
} from '../tasks/taskConfig.js';
import StreakModal from '../streak/StreakModal.jsx';
import { useStreak } from '../streak/useStreak.js';
import { getLevelByStreak } from '../streak/levels.js';
import SettingsModal from '../settings/SettingsModal.jsx';
import { useSettings } from '../settings/useSettings.js';

const DashboardPage = ({ user }) => {
  const { isDark, setThemeMode, setAccent, theme } = useTheme();
  const {
    tasks,
    error: taskError,
    clearError,
    fetchTasks,
    addTask,
    updateTask,
    deleteTask,
  } = useTasks(user);
  const {
    settings,
    updateSettings,
    resetSettings,
    error: settingsError,
  } = useSettings(user);
  const { streak, lastActivityDate, recoveryAvailable, markActivity } =
    useStreak(user);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [streakModalOpen, setStreakModalOpen] = useState(false);
  const [addTaskModalOpen, setAddTaskModalOpen] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Settings (loaded from the account) drive the theme.
  useEffect(() => {
    setThemeMode(settings.themeMode);
  }, [settings.themeMode, setThemeMode]);

  useEffect(() => {
    setAccent(settings.themeColor, settings.customColor);
  }, [settings.themeColor, settings.customColor, setAccent]);

  const displayName =
    settings.displayName ||
    user.displayName ||
    user.email?.split('@')[0] ||
    'friend';
  const language = settings.language;

  // Pick a new greeting only when the name or language changes.
  const greeting = useMemo(
    () => getGreetingPhrase(language, displayName),
    [language, displayName]
  );

  const filteredTasks = useMemo(
    () => filterTasks(tasks, filters),
    [tasks, filters]
  );
  const filtersActive = hasActiveFilters(filters);
  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const progress =
    tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const handleUpdateTask = async (taskId, updates) => {
    const before = tasks.find((t) => t.id === taskId);
    const saved = await updateTask(taskId, updates);
    if (
      saved &&
      updates.status === 'completed' &&
      before?.status !== 'completed'
    ) {
      markActivity();
    }
    return saved;
  };

  const handleExport = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      app: APP_INFO.name,
      settings,
      tasks: tasks.map(
        ({
          title,
          emoji,
          status,
          category,
          priority,
          timeslot,
          createdAt,
        }) => ({
          title,
          emoji,
          status,
          category,
          priority,
          timeslot,
          createdAt,
        })
      ),
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = `rise-export-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleLogout = async () => {
    clearSettings();
    await signOut(auth);
  };

  return (
    <>
      <div
        className="min-h-screen flex flex-col relative overflow-hidden"
        style={{
          color: theme.text,
          background: isDark
            ? 'radial-gradient(circle at bottom right, rgb(var(--accent-main) / 0.10) 0%, #000000 75%)'
            : 'radial-gradient(circle at top left, rgb(var(--accent-main) / 0.10) 0%, transparent 55%), radial-gradient(circle at bottom right, rgb(var(--accent-main) / 0.08) 0%, transparent 45%), linear-gradient(180deg, var(--bg-primary) 0%, var(--bg-secondary) 45%, var(--bg-tertiary) 100%)',
        }}
      >
        <ParticlesBackground intense />

        <DashboardHeader
          sizes={getUISizes(settings.uiScale)}
          greeting={greeting}
          streak={streak}
          currentLevel={getLevelByStreak(streak)}
          onSettingsClick={() => setSettingsOpen(true)}
          onStreakClick={() => setStreakModalOpen(true)}
        />

        <main
          className="flex-grow px-6 py-8 relative z-10"
          dir={language === 'ar' ? 'rtl' : 'ltr'}
        >
          <AnimatePresence>
            {taskError && (
              <motion.div
                role="alert"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-6 p-3 app-card-slim border-red-500/40 bg-red-500/10 flex items-center justify-between gap-4"
              >
                <span className="text-sm font-semibold text-red-600 dark:text-red-300">
                  {taskError}
                </span>
                <button
                  onClick={clearError}
                  className="text-xs font-bold underline text-red-600 dark:text-red-300"
                >
                  Dismiss
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between mb-8 gap-4">
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setAddTaskModalOpen(true)}
              className="app-card-accent px-6 py-3 bg-gradient-to-r from-accent-main to-accent-dark hover:from-accent-light hover:to-accent-main text-white font-bold text-sm flex items-center gap-2.5 transition-all shadow-lg hover:shadow-xl hover:shadow-accent-main/25 border border-accent-main/30"
            >
              <Plus className="w-5 h-5" aria-hidden="true" />
              Add Task
            </motion.button>

            <div className="flex items-center gap-3">
              <span
                className="text-sm font-semibold text-slate-600 dark:text-slate-300"
                aria-live="polite"
              >
                {completedCount}/{tasks.length} done · {progress}%
              </span>
              <motion.button
                whileHover={{ scale: 1.08, y: -1 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => setShowAnalytics((v) => !v)}
                aria-pressed={showAnalytics}
                className={`app-card-slim px-4 py-2.5 text-sm font-bold transition-all flex items-center gap-2 ${
                  showAnalytics
                    ? 'bg-accent-main/10 border-accent-main/40 text-accent-main shadow-lg shadow-accent-main/20'
                    : 'border-slate-200/60 dark:border-slate-600/30 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <span className="text-lg" aria-hidden="true">
                  📊
                </span>
                Analytics
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.08, y: -1 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => setShowFilters((v) => !v)}
                aria-pressed={showFilters}
                className={`app-card-slim px-4 py-2.5 text-sm font-bold transition-all flex items-center gap-2 ${
                  showFilters
                    ? 'bg-purple-500/10 border-purple-500/40 text-purple-600 dark:text-purple-400 shadow-lg shadow-purple-500/20'
                    : 'border-slate-200/60 dark:border-slate-600/30 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <span className="text-lg" aria-hidden="true">
                  🔍
                </span>
                Filters
              </motion.button>
            </div>
          </div>

          <AnimatePresence>
            {showFilters && (
              <TaskFilters
                filters={filters}
                onChange={setFilters}
                language={language}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showAnalytics && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="mb-8 overflow-hidden"
              >
                <TaskAnalyticsDashboard tasks={tasks} />
              </motion.div>
            )}
          </AnimatePresence>

          {filtersActive && (
            <div className="mb-4 p-3 app-card-slim bg-accent-main/5 border-accent-main/30 flex items-center justify-between">
              <span className="text-sm font-medium text-accent-main">
                Showing {filteredTasks.length} of {tasks.length} tasks
              </span>
              <button
                onClick={() => setFilters(EMPTY_FILTERS)}
                className="text-xs font-bold text-accent-main hover:text-accent-dark underline"
              >
                Reset Filters
              </button>
            </div>
          )}

          <TaskGrid
            tasks={filteredTasks}
            isFiltered={filtersActive}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={deleteTask}
          />
        </main>

        <footer
          className="w-full max-w-[2200px] mx-auto px-6 pb-6 mt-auto flex justify-between items-center text-[10px] opacity-40 relative z-10"
          style={{ color: theme.textSecondary }}
        >
          <span>Designed by {APP_INFO.author}</span>
          <span>
            © {new Date().getFullYear()} {APP_INFO.name}
          </span>
        </footer>
      </div>

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onChange={updateSettings}
        onReset={resetSettings}
        onExport={handleExport}
        onLogout={handleLogout}
        saveError={settingsError}
      />

      <StreakModal
        isOpen={streakModalOpen}
        onClose={() => setStreakModalOpen(false)}
        streak={streak}
        lastActivityDate={lastActivityDate}
        displayName={displayName}
        recoveryAvailable={recoveryAvailable}
        language={language}
      />

      <AddTaskModal
        isOpen={addTaskModalOpen}
        onClose={() => setAddTaskModalOpen(false)}
        onAddTask={addTask}
      />
    </>
  );
};

export default DashboardPage;

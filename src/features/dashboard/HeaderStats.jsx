/**
 * Streak counter and settings button in the dashboard header.
 */

import { motion } from 'framer-motion';

const HeaderStats = ({
  streak = 0,
  currentLevel,
  onSettingsClick,
  onStreakClick,
}) => (
  <div className="justify-self-end">
    <div className="flex items-center gap-6">
      <motion.button
        className="app-card-slim cursor-pointer flex flex-row items-center gap-2 px-3 py-2 transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-orange-500 hover:bg-orange-500/10 border border-transparent hover:border-orange-500/30"
        onClick={onStreakClick}
        whileHover={{ scale: 1.05, y: -1 }}
        whileTap={{ scale: 0.95 }}
        aria-label={`Streak: ${streak} ${streak === 1 ? 'day' : 'days'}. Open streak details`}
        title="Streak details"
      >
        <span className="text-2xl" aria-hidden="true">
          {currentLevel?.icon || '🔥'}
        </span>
        <span className="text-sm font-bold font-mono text-slate-900 dark:text-white">
          {streak}
        </span>
      </motion.button>

      <motion.button
        whileHover={{ scale: 1.05, y: -1, rotate: 90 }}
        whileTap={{ scale: 0.95 }}
        onClick={onSettingsClick}
        className="app-card-slim w-10 h-10 transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-accent-main hover:bg-accent-main/10 border border-transparent hover:border-accent-main/30 flex items-center justify-center"
        aria-label="Open settings"
        title="Settings"
      >
        <svg
          className="w-5 h-5 text-slate-900 dark:text-white"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
      </motion.button>
    </div>
  </div>
);

export default HeaderStats;

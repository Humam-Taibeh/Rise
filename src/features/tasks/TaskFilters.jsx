/**
 * Search and filter panel for the task grid. Options are derived from
 * taskConfig so they always match the values tasks can actually have.
 */

import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import {
  ANY,
  EMPTY_FILTERS,
  TASK_CATEGORIES,
  TASK_STATUSES,
  TASK_TIMESLOTS,
} from './taskConfig.js';

const toOptions = (entries, allLabel, allEmoji) => [
  { value: ANY, label: allLabel, emoji: allEmoji },
  ...Object.entries(entries).map(([value, { label, emoji, icon }]) => ({
    value,
    label,
    emoji: emoji || icon,
  })),
];

const GROUPS = [
  {
    key: 'status',
    title: 'Task Status',
    icon: '🎯',
    options: toOptions(TASK_STATUSES, 'All Statuses', '📋'),
    active:
      'bg-purple-500/15 border-purple-500/40 text-purple-700 dark:text-purple-300 shadow-lg shadow-purple-500/20',
    idle: 'hover:bg-purple-50 dark:hover:bg-purple-500/10 hover:border-purple-300 dark:hover:border-purple-500/40',
  },
  {
    key: 'category',
    title: 'Categories',
    icon: '🏷️',
    options: toOptions(TASK_CATEGORIES, 'All Categories', '📦'),
    active:
      'bg-blue-500/15 border-blue-500/40 text-blue-700 dark:text-blue-300 shadow-lg shadow-blue-500/20',
    idle: 'hover:bg-blue-50 dark:hover:bg-blue-500/10 hover:border-blue-300 dark:hover:border-blue-500/40',
  },
  {
    key: 'timeslot',
    title: 'Time Slot',
    icon: '⏰',
    options: toOptions(TASK_TIMESLOTS, 'Any Time', '🕐'),
    active:
      'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300 shadow-lg shadow-amber-500/20',
    idle: 'hover:bg-amber-50 dark:hover:bg-amber-500/10 hover:border-amber-300 dark:hover:border-amber-500/40',
  },
];

const TaskFilters = ({ filters, onChange, language }) => (
  <motion.div
    initial={{ opacity: 0, y: -15 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -15 }}
    transition={{ duration: 0.2 }}
    className="mb-8 p-6 app-card bg-gradient-to-br from-accent-main/5 via-transparent to-accent-light/5 border-accent-main/30"
  >
    <div className="mb-6">
      <label
        htmlFor="task-search"
        className="flex items-center gap-2.5 mb-3 text-sm font-bold text-accent-main"
      >
        <span className="text-lg" aria-hidden="true">
          🔎
        </span>
        Search
      </label>
      <div className="app-card-slim flex items-center gap-3 px-4 py-3 border-accent-main/30">
        <Search className="w-4 h-4 text-accent-main" aria-hidden="true" />
        <input
          id="task-search"
          type="search"
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
          placeholder={
            language === 'ar' ? 'ابحث عن مهمة...' : 'Search tasks...'
          }
          className="w-full bg-transparent outline-none text-sm font-semibold text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400"
        />
      </div>
    </div>

    {GROUPS.map((group) => (
      <fieldset key={group.key} className="mb-6">
        <legend className="flex items-center gap-2.5 mb-3 text-sm font-bold text-slate-800 dark:text-slate-200">
          <span className="text-lg" aria-hidden="true">
            {group.icon}
          </span>
          {group.title}
        </legend>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {group.options.map((item) => {
            const selected = filters[group.key] === item.value;
            return (
              <motion.button
                key={item.value}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() =>
                  onChange({ ...filters, [group.key]: item.value })
                }
                aria-pressed={selected}
                className={`app-card-slim px-3.5 py-2.5 text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  selected
                    ? group.active
                    : `border-slate-200/60 dark:border-slate-600/30 text-slate-700 dark:text-slate-300 ${group.idle}`
                }`}
              >
                <span aria-hidden="true">{item.emoji}</span>
                <span>{item.label}</span>
              </motion.button>
            );
          })}
        </div>
      </fieldset>
    ))}

    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => onChange(EMPTY_FILTERS)}
      className="app-card-slim w-full px-4 py-2 text-xs font-bold transition-all border-slate-200/60 dark:border-slate-600/30 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50"
    >
      Clear All Filters
    </motion.button>
  </motion.div>
);

export default TaskFilters;

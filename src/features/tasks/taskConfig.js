/**
 * Task vocabulary. These value sets mirror the CHECK constraints in
 * supabase/migrations/20261010000001_add_check_constraints.sql.
 */

export const TASK_STATUSES = {
  processing: { label: 'In Progress', icon: '⏳' },
  completed: { label: 'Completed', icon: '✅' },
  missed: { label: 'Missed', icon: '❌' },
};

export const TASK_CATEGORIES = {
  work: { label: 'Work', emoji: '💼', color: '#3b82f6' },
  health: { label: 'Health', emoji: '💪', color: '#10b981' },
  learning: { label: 'Learning', emoji: '📚', color: '#f59e0b' },
  personal: { label: 'Personal', emoji: '🎯', color: '#8b5cf6' },
  other: { label: 'Other', emoji: '✨', color: '#6b7280' },
};

export const TASK_PRIORITIES = {
  high: { label: 'High', emoji: '🔴', color: '#ef4444' },
  medium: { label: 'Medium', emoji: '🟡', color: '#f59e0b' },
  low: { label: 'Low', emoji: '🟢', color: '#10b981' },
};

export const TASK_TIMESLOTS = {
  morning: { label: 'Morning', emoji: '🌅' },
  daytime: { label: 'Daytime', emoji: '☀️' },
  night: { label: 'Night', emoji: '🌙' },
  all: { label: 'All Day', emoji: '🔄' },
};

export const TASK_TITLE_MAX_LENGTH = 200;

export const DEFAULT_TASK = {
  title: '',
  emoji: '✨',
  status: 'processing',
  category: 'work',
  priority: 'medium',
  timeslot: 'morning',
};

export const QUICK_TASK_TEMPLATES = [
  { title: 'Review Code', emoji: '👀', category: 'work', priority: 'medium' },
  { title: 'Exercise', emoji: '🏃', category: 'health', priority: 'high' },
  { title: 'Read Article', emoji: '📖', category: 'learning', priority: 'low' },
  { title: 'Team Meeting', emoji: '👥', category: 'work', priority: 'high' },
  { title: 'Meditation', emoji: '🧘', category: 'health', priority: 'medium' },
  {
    title: 'Side Project',
    emoji: '🚀',
    category: 'learning',
    priority: 'medium',
  },
  {
    title: 'Grocery Shopping',
    emoji: '🛒',
    category: 'personal',
    priority: 'low',
  },
  { title: 'Family Time', emoji: '👨‍👩‍👧', category: 'personal', priority: 'high' },
];

/** Badge classes per status, for dark and light mode. */
export const statusBadgeClass = (status, isDark) => {
  const classes = {
    completed: isDark
      ? 'bg-green-500/30 text-green-300'
      : 'bg-green-200 text-green-800',
    processing: isDark
      ? 'bg-blue-500/30 text-blue-300'
      : 'bg-blue-200 text-blue-800',
    missed: isDark ? 'bg-red-500/30 text-red-300' : 'bg-red-200 text-red-800',
  };
  return classes[status] || classes.processing;
};

export const ANY = 'any';

export const EMPTY_FILTERS = {
  query: '',
  status: ANY,
  category: ANY,
  timeslot: ANY,
};

/** Apply the dashboard filters to a task list. */
export const filterTasks = (tasks, { query, status, category, timeslot }) => {
  const needle = query.trim().toLowerCase();
  return tasks.filter(
    (t) =>
      (!needle || (t.title || '').toLowerCase().includes(needle)) &&
      (status === ANY || t.status === status) &&
      (category === ANY || t.category === category) &&
      (timeslot === ANY || t.timeslot === timeslot)
  );
};

export const hasActiveFilters = (filters) =>
  filters.query.trim() !== '' ||
  filters.status !== ANY ||
  filters.category !== ANY ||
  filters.timeslot !== ANY;

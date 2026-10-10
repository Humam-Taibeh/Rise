import { describe, expect, it } from 'vitest';
import { allowedValues } from '../../test/rulesSource.js';
import {
  ANY,
  DEFAULT_TASK,
  EMPTY_FILTERS,
  QUICK_TASK_TEMPLATES,
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
  TASK_TIMESLOTS,
  filterTasks,
  hasActiveFilters,
} from './taskConfig.js';

const tasks = [
  {
    id: 1,
    title: 'Write report',
    status: 'processing',
    category: 'work',
    timeslot: 'morning',
  },
  {
    id: 2,
    title: 'Gym',
    status: 'completed',
    category: 'health',
    timeslot: 'night',
  },
  {
    id: 3,
    title: 'Read a paper',
    status: 'missed',
    category: 'learning',
    timeslot: 'all',
  },
];

describe('filterTasks', () => {
  it('returns everything with empty filters', () => {
    expect(filterTasks(tasks, EMPTY_FILTERS)).toHaveLength(3);
  });

  it('searches titles case-insensitively', () => {
    expect(
      filterTasks(tasks, { ...EMPTY_FILTERS, query: '  REPORT ' }).map(
        (t) => t.id
      )
    ).toEqual([1]);
  });

  it('filters by status, category and time slot together', () => {
    expect(
      filterTasks(tasks, { ...EMPTY_FILTERS, status: 'processing' }).map(
        (t) => t.id
      )
    ).toEqual([1]);
    expect(
      filterTasks(tasks, {
        ...EMPTY_FILTERS,
        category: 'health',
        timeslot: 'night',
      }).map((t) => t.id)
    ).toEqual([2]);
  });

  it('treats the "all day" time slot as a value, not as "any"', () => {
    expect(
      filterTasks(tasks, { ...EMPTY_FILTERS, timeslot: 'all' }).map((t) => t.id)
    ).toEqual([3]);
  });
});

describe('hasActiveFilters', () => {
  it('detects any non-default filter', () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, query: ' ' })).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, category: 'work' })).toBe(true);
  });
});

describe('task vocabulary', () => {
  it('uses a filter sentinel that cannot collide with a real value', () => {
    for (const set of [TASK_STATUSES, TASK_CATEGORIES, TASK_TIMESLOTS]) {
      expect(Object.keys(set)).not.toContain(ANY);
    }
  });

  it('has defaults and templates that only use known values', () => {
    expect(TASK_STATUSES).toHaveProperty(DEFAULT_TASK.status);
    expect(TASK_CATEGORIES).toHaveProperty(DEFAULT_TASK.category);
    expect(TASK_PRIORITIES).toHaveProperty(DEFAULT_TASK.priority);
    expect(TASK_TIMESLOTS).toHaveProperty(DEFAULT_TASK.timeslot);
    for (const t of QUICK_TASK_TEMPLATES) {
      expect(TASK_CATEGORIES).toHaveProperty(t.category);
      expect(TASK_PRIORITIES).toHaveProperty(t.priority);
    }
  });

  it('matches the value lists in firestore.rules', () => {
    const keys = (set) => Object.keys(set).sort();
    expect(allowedValues('t.status')).toEqual(keys(TASK_STATUSES));
    expect(allowedValues('t.category')).toEqual(keys(TASK_CATEGORIES));
    expect(allowedValues('t.priority')).toEqual(keys(TASK_PRIORITIES));
    expect(allowedValues('t.timeslot')).toEqual(keys(TASK_TIMESLOTS));
  });
});

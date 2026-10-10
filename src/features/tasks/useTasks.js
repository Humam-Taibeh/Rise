/**
 * Task CRUD against Supabase with optimistic updates. Every optimistic
 * change is rolled back if the database rejects it.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabaseClient.js';
import { DB_TABLES } from '../../config/app.js';
import { createLogger } from '../../lib/logger.js';
import { DEFAULT_TASK } from './taskConfig.js';

const logger = createLogger('useTasks');

export const useTasks = (user) => {
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState(null);
  const tasksRef = useRef(tasks);

  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  const fail = useCallback((operation, err) => {
    logger.error(operation, err);
    setError(`Could not ${operation}. Please try again.`);
    return false;
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const fetchTasks = useCallback(async () => {
    if (!user) {
      setTasks([]);
      return;
    }
    const { data, error: err } = await supabase
      .from(DB_TABLES.tasks)
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true });

    if (err) {
      logger.error('load tasks', err);
      setError('Could not load your tasks. Please refresh the page.');
      return;
    }
    setTasks(data);
  }, [user]);

  const addTask = useCallback(
    async (fields) => {
      const title = fields.title?.trim();
      if (!user || !title) return false;

      const tempId = `temp-${Date.now()}`;
      const draft = {
        title,
        emoji: fields.emoji || DEFAULT_TASK.emoji,
        status: DEFAULT_TASK.status,
        timeslot: fields.timeslot || DEFAULT_TASK.timeslot,
        category: fields.category || DEFAULT_TASK.category,
        priority: fields.priority || DEFAULT_TASK.priority,
      };
      setTasks((prev) => [...prev, { id: tempId, ...draft }]);

      const { data, error: err } = await supabase
        .from(DB_TABLES.tasks)
        .insert({ user_id: user.id, ...draft })
        .select()
        .single();

      if (err) {
        setTasks((prev) => prev.filter((t) => t.id !== tempId));
        return fail('add the task', err);
      }
      setTasks((prev) => prev.map((t) => (t.id === tempId ? data : t)));
      return true;
    },
    [user, fail]
  );

  const updateTask = useCallback(
    async (taskId, updates) => {
      if (!user) return false;

      const previous = tasksRef.current.find((t) => t.id === taskId);
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, ...updates } : t))
      );

      const { error: err } = await supabase
        .from(DB_TABLES.tasks)
        .update(updates)
        .eq('id', taskId)
        .eq('user_id', user.id);

      if (err) {
        if (previous)
          setTasks((prev) => prev.map((t) => (t.id === taskId ? previous : t)));
        return fail('save the task', err);
      }
      return true;
    },
    [user, fail]
  );

  const deleteTask = useCallback(
    async (taskId) => {
      if (!user) return false;

      const index = tasksRef.current.findIndex((t) => t.id === taskId);
      const removed = tasksRef.current[index];
      setTasks((prev) => prev.filter((t) => t.id !== taskId));

      const { error: err } = await supabase
        .from(DB_TABLES.tasks)
        .delete()
        .eq('id', taskId)
        .eq('user_id', user.id);

      if (err) {
        if (removed) {
          setTasks((prev) => {
            const next = [...prev];
            next.splice(index, 0, removed);
            return next;
          });
        }
        return fail('delete the task', err);
      }
      return true;
    },
    [user, fail]
  );

  return {
    tasks,
    error,
    clearError,
    fetchTasks,
    addTask,
    updateTask,
    deleteTask,
  };
};

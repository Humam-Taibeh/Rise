/**
 * Task CRUD against Firestore (users/{uid}/tasks) with optimistic updates.
 * Every optimistic change is rolled back if the write is rejected.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore/lite';
import { db } from '../../lib/firebase.js';
import { createLogger } from '../../lib/logger.js';
import { DEFAULT_TASK } from './taskConfig.js';

const logger = createLogger('useTasks');

const tasksOf = (uid) => collection(db, 'users', uid, 'tasks');

/** Firestore document -> plain task object used by the UI. */
const fromDoc = (snapshot) => {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    ...data,
    createdAt: data.createdAt?.toDate?.().toISOString() ?? null,
    updatedAt: data.updatedAt?.toDate?.().toISOString() ?? null,
  };
};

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
    try {
      const snapshot = await getDocs(
        query(tasksOf(user.uid), orderBy('createdAt', 'asc'))
      );
      setTasks(snapshot.docs.map(fromDoc));
    } catch (err) {
      logger.error('load tasks', err);
      setError('Could not load your tasks. Please refresh the page.');
    }
  }, [user]);

  const addTask = useCallback(
    async (fields) => {
      const title = fields.title?.trim();
      if (!user || !title) return false;

      const draft = {
        title,
        emoji: fields.emoji || DEFAULT_TASK.emoji,
        status: DEFAULT_TASK.status,
        timeslot: fields.timeslot || DEFAULT_TASK.timeslot,
        category: fields.category || DEFAULT_TASK.category,
        priority: fields.priority || DEFAULT_TASK.priority,
      };
      const tempId = `temp-${Date.now()}`;
      const now = new Date().toISOString();
      setTasks((prev) => [
        ...prev,
        { id: tempId, ...draft, createdAt: now, updatedAt: now },
      ]);

      try {
        const ref = await addDoc(tasksOf(user.uid), {
          ...draft,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setTasks((prev) =>
          prev.map((t) => (t.id === tempId ? { ...t, id: ref.id } : t))
        );
        return true;
      } catch (err) {
        setTasks((prev) => prev.filter((t) => t.id !== tempId));
        return fail('add the task', err);
      }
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

      try {
        await updateDoc(doc(tasksOf(user.uid), taskId), {
          ...updates,
          updatedAt: serverTimestamp(),
        });
        return true;
      } catch (err) {
        if (previous) {
          setTasks((prev) => prev.map((t) => (t.id === taskId ? previous : t)));
        }
        return fail('save the task', err);
      }
    },
    [user, fail]
  );

  const deleteTask = useCallback(
    async (taskId) => {
      if (!user) return false;

      const index = tasksRef.current.findIndex((t) => t.id === taskId);
      const removed = tasksRef.current[index];
      setTasks((prev) => prev.filter((t) => t.id !== taskId));

      try {
        await deleteDoc(doc(tasksOf(user.uid), taskId));
        return true;
      } catch (err) {
        if (removed) {
          setTasks((prev) => {
            const next = [...prev];
            next.splice(index, 0, removed);
            return next;
          });
        }
        return fail('delete the task', err);
      }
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

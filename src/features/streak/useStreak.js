/**
 * Loads the user's streak from the `streak` map of users/{uid} and records
 * daily activity.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore/lite';
import { db } from '../../lib/firebase.js';
import { createLogger } from '../../lib/logger.js';
import { toLocalISODate } from '../../lib/date.js';
import { currentStreak, recordActivity } from './streak.js';

const logger = createLogger('useStreak');

const EMPTY = { streak: 0, lastActivityDate: null, recoveryAvailable: true };

const fromStored = (s) => ({
  streak: s?.count ?? 0,
  lastActivityDate: s?.lastActivityDate ?? null,
  recoveryAvailable: s?.recoveryAvailable ?? true,
});

const toStored = (state) => ({
  count: state.streak,
  lastActivityDate: state.lastActivityDate,
  recoveryAvailable: state.recoveryAvailable,
});

export const useStreak = (user) => {
  const [state, setState] = useState(EMPTY);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;

    (async () => {
      try {
        const snapshot = await getDoc(doc(db, 'users', user.uid));
        if (!cancelled && snapshot.data()?.streak) {
          setState(fromStored(snapshot.data().streak));
        }
      } catch (err) {
        logger.error('load streak', err);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user]);

  /** Call when the user completes a task. */
  const markActivity = useCallback(async () => {
    if (!user) return;
    const next = recordActivity(stateRef.current, toLocalISODate());
    if (!next.changed) return;

    const previous = stateRef.current;
    const updated = {
      streak: next.streak,
      lastActivityDate: next.lastActivityDate,
      recoveryAvailable: next.recoveryAvailable,
    };
    stateRef.current = updated;
    setState(updated);

    try {
      await setDoc(
        doc(db, 'users', user.uid),
        { streak: toStored(updated) },
        { merge: true }
      );
    } catch (err) {
      logger.error('save streak', err);
      stateRef.current = previous;
      setState(previous);
    }
  }, [user]);

  return {
    streak: currentStreak(state, toLocalISODate()),
    lastActivityDate: state.lastActivityDate,
    recoveryAvailable: state.recoveryAvailable,
    markActivity,
  };
};

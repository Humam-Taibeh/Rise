/**
 * Loads the user's streak from `user_profile` and records daily activity.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabaseClient.js';
import { DB_TABLES } from '../../config/app.js';
import { createLogger } from '../../lib/logger.js';
import { toLocalISODate } from '../../lib/date.js';
import { currentStreak, recordActivity } from './streak.js';

const logger = createLogger('useStreak');

const EMPTY = { streak: 0, lastActivityDate: null, recoveryAvailable: true };

const fromRow = (row) => ({
  streak: row.streak ?? 0,
  lastActivityDate: row.last_activity_date ?? null,
  recoveryAvailable: row.streak_recovery_available ?? true,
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
      const { data, error } = await supabase
        .from(DB_TABLES.profile)
        .select('streak, last_activity_date, streak_recovery_available')
        .eq('user_id', user.id)
        .maybeSingle();

      if (cancelled) return;
      if (error) {
        logger.error('load streak', error);
        return;
      }
      if (data) setState(fromRow(data));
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

    const { error } = await supabase.from(DB_TABLES.profile).upsert(
      {
        user_id: user.id,
        streak: next.streak,
        last_activity_date: next.lastActivityDate,
        streak_recovery_available: next.recoveryAvailable,
      },
      { onConflict: 'user_id' }
    );

    if (error) {
      logger.error('save streak', error);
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

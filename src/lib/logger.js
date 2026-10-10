/**
 * Module-scoped console logger. Debug output only appears when DEBUG is on;
 * warnings and errors are always reported.
 */

import { DEBUG } from '../config/app.js';

const prefix = (level, module) => `[${level}] [${module}]`;

export const createLogger = (module) => ({
  debug: (message, data) => {
    if (DEBUG) console.debug(prefix('DEBUG', module), message, data ?? '');
  },
  warn: (message, data) =>
    console.warn(prefix('WARN', module), message, data ?? ''),
  error: (message, error) =>
    console.error(prefix('ERROR', module), message, error ?? ''),
});

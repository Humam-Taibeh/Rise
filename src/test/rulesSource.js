/**
 * Reads value lists out of firestore.rules so unit tests can check that the
 * app and the security rules agree.
 */

import fs from 'node:fs';

const rules = fs.readFileSync(
  new URL('../../firestore.rules', import.meta.url),
  'utf8'
);

/**
 * @param {string} field - e.g. "t.status" or "s.themeColor"
 * @returns {string[]} the sorted values of `<field> in [...]`
 */
export const allowedValues = (field) => {
  const escaped = field.replace('.', '\\.');
  const match = rules.match(new RegExp(`${escaped} in \\[([^\\]]*)\\]`));
  if (!match) throw new Error(`No "${field} in [...]" list in firestore.rules`);
  return match[1]
    .split(',')
    .map((v) => v.trim().replace(/'/g, ''))
    .sort();
};

/** @returns {string[]} the sorted keys allowed by `<map>.keys().hasOnly([...])` */
export const allowedKeys = (map) => {
  const match = rules.match(
    new RegExp(`${map}\\.keys\\(\\)\\.hasOnly\\(\\[([^\\]]*)\\]\\)`)
  );
  if (!match) throw new Error(`No "${map}.keys().hasOnly" in firestore.rules`);
  return match[1]
    .split(',')
    .map((v) => v.trim().replace(/'/g, ''))
    .sort();
};

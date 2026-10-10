/**
 * Preset accent colors.
 */

import { motion } from 'framer-motion';
import { THEME_COLORS } from '../../config/app.js';

const ThemeColorPicker = ({ selectedColor, onColorSelect }) => (
  <div className="grid grid-cols-4 gap-4 justify-items-center">
    {Object.entries(THEME_COLORS).map(([key, { primary }]) => {
      const selected = selectedColor === key;
      return (
        <motion.button
          key={key}
          onClick={() => onColorSelect(key)}
          className={`w-12 h-12 rounded-full transition-shadow ${
            selected
              ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white ring-offset-transparent'
              : ''
          }`}
          style={{
            backgroundColor: primary,
            boxShadow: selected ? `0 0 20px ${primary}80` : 'none',
          }}
          title={key.charAt(0).toUpperCase() + key.slice(1)}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          aria-label={`Use ${key} accent color`}
          aria-pressed={selected}
        >
          {selected && (
            <span
              className="block w-3 h-3 bg-white rounded-full mx-auto"
              aria-hidden="true"
            />
          )}
        </motion.button>
      );
    })}
  </div>
);

export default ThemeColorPicker;

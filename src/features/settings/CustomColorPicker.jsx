/**
 * Pick any color and apply it as the accent.
 */

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const CustomColorPicker = ({ label, customColor, selected, onApply }) => {
  const [draft, setDraft] = useState(customColor);

  useEffect(() => setDraft(customColor), [customColor]);

  return (
    <div className="mt-5 p-3 rounded-2xl border border-slate-200/60 dark:border-white/10 flex items-center justify-between gap-3">
      <label
        htmlFor="custom-accent"
        className="text-sm font-semibold text-slate-700 dark:text-slate-300"
      >
        {label}
      </label>
      <div className="flex items-center gap-3">
        <input
          id="custom-accent"
          type="color"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="w-10 h-10 rounded-xl border-2 border-slate-300 dark:border-white/20 cursor-pointer bg-transparent"
        />
        <motion.button
          onClick={() => onApply(draft)}
          className={`px-3 py-2 rounded-xl text-xs font-bold text-white transition-shadow ${
            selected && draft === customColor
              ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white ring-offset-transparent'
              : ''
          }`}
          style={{ backgroundColor: draft }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Apply
        </motion.button>
      </div>
    </div>
  );
};

export default CustomColorPicker;

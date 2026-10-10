/**
 * Animated greeting in the dashboard header.
 */

import { motion } from 'framer-motion';

const HeaderGreeting = ({ phrase = '', size = 'text-2xl' }) => (
  <div key={phrase} className="justify-self-center text-center animate-rise-in">
    <motion.p
      initial={{ opacity: 0, filter: 'blur(10px)' }}
      animate={{ opacity: 1, filter: 'blur(0px)' }}
      transition={{ duration: 0.8, delay: 0.2 }}
      className={`${size} font-semibold app-card-slim px-6 py-3 inline-block text-slate-900 dark:text-white`}
    >
      {phrase}
    </motion.p>
  </div>
);

export default HeaderGreeting;

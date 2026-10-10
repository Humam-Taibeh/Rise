import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useTheme } from '../../theme/ThemeContext.jsx';
import { toLocalISODate } from '../../lib/date.js';
import { LEVELS, getLevelByStreak } from './levels.js';
import { recentDays } from './streak.js';

const translations = {
  en: {
    streakHub: 'Streak Hub',
    status: 'Status',
    levels: 'Levels',
    sevenDayHistory: '7-Day History',
    weeklyRecovery: 'Weekly Recovery',
    weeklyRecoveryDesc: 'Protect your streak once per week',
    available: 'Available',
    used: 'Used',
    howItWorks: 'How It Works',
    howItWorksItems: [
      'Daily Ignite: Complete at least one task each day to keep your streak alive.',
      'The Reset: Miss more than a day and your streak starts again from 1.',
      'Shield Up: Once per week, a single missed day is forgiven automatically 🛡️.',
      'Legendary Status: Reach new levels and icons as your streak grows.',
    ],
    levelNames: ['The Flame', 'The Focus', 'The Legend', 'The Beast'],
    levelDescriptions: [
      'Ignite your daily habit fire!',
      'Channel your inner focus!',
      'Become the legendary achiever!',
      'Unleash the beast within!',
    ],
    statusGreetings: [
      "{name}, you've ignited the spark!",
      '{name}, focus is your superpower!',
      "{name}, you're legendary!",
      "{name}, you're unstoppable!",
    ],
    ranges: ['1-7 Days', '8-21 Days', '22-49 Days', '50+ Days'],
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    daysLabel: (n) => (n === 1 ? 'Day' : 'Days'),
  },
  ar: {
    streakHub: 'مركز السلسلة',
    status: 'الحالة',
    levels: 'المستويات',
    sevenDayHistory: 'تاريخ 7 أيام',
    weeklyRecovery: 'الاستعادة الأسبوعية',
    weeklyRecoveryDesc: 'احمِ سلسلتك مرة واحدة في الأسبوع',
    available: 'متاح',
    used: 'مستخدم',
    howItWorks: 'كيف يعمل',
    howItWorksItems: [
      'الشعلة اليومية: أنجز مهمة واحدة على الأقل كل يوم لتحافظ على سلسلتك.',
      'قانون الاستمرارية: إذا فاتك أكثر من يوم ستبدأ السلسلة من جديد من 1.',
      'درع الحماية: مرة واحدة كل أسبوع، يُغفر لك يوم فائت تلقائياً 🛡️.',
      'الرتب الأسطورية: تصل إلى مستويات وأيقونات جديدة كلما طالت سلسلتك.',
    ],
    levelNames: [
      'شرارة الانضباط',
      'سيد الاستمرارية',
      'مُنجز النخبة',
      'الوحش الذي لا يُقهر',
    ],
    levelDescriptions: [
      'بداية الطريق - شعلة صغيرة ستحرق المستحيل.',
      'سيد التركيز - لقد وجدت إيقاعك الخاص.',
      'مُنجز النخبة - أنت ترفع سقف التحدي كل يوم.',
      'سيادة كاملة - لقد أصبحت الانضباط بحد ذاته.',
    ],
    statusGreetings: [
      '{name}، لقد بدأت بقوة!',
      '{name}، التركيز هو قوتك الخارقة!',
      '{name}، أنت أسطوري!',
      '{name}، أنت لا تقهر!',
    ],
    ranges: ['1-7 أيام', '8-21 يوم', '22-49 يوم', '50+ يوم'],
    days: [
      'الأحد',
      'الاثنين',
      'الثلاثاء',
      'الأربعاء',
      'الخميس',
      'الجمعة',
      'السبت',
    ],
    daysLabel: (n) =>
      n === 1
        ? 'يوم'
        : n === 2
          ? 'يومان'
          : n >= 3 && n <= 10
            ? 'أيام'
            : 'يوماً',
  },
};

const StreakModal = ({
  isOpen,
  onClose,
  streak,
  lastActivityDate,
  displayName,
  recoveryAvailable,
  language,
}) => {
  const [view, setView] = useState('status'); // 'status' or 'levels'
  const { isDark } = useTheme();
  const t = translations[language] || translations.en;

  const currentLevel = getLevelByStreak(streak);
  // Translated level arrays are ordered lowest level first.
  const [greetingBefore, greetingAfter] =
    t.statusGreetings[currentLevel.level - 1].split('{name}');

  const historyData = recentDays(
    { streak, lastActivityDate, recoveryAvailable },
    toLocalISODate()
  ).map(({ date, active }) => {
    const [y, m, d] = date.split('-').map(Number);
    return {
      date,
      day: t.days[new Date(y, m - 1, d).getDay()],
      icon: active ? '🔥' : '🔘',
    };
  });

  const levels = [...LEVELS].reverse(); // lowest first, matching the translations

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={`fixed inset-0 backdrop-blur-sm flex items-center justify-center p-4 z-50 ${isDark ? 'bg-black/70' : 'bg-black/30'}`}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className={`backdrop-blur-xl rounded-3xl p-8 w-full max-w-2xl border ${
              isDark
                ? 'bg-black/80 text-white border-white/10'
                : 'bg-white/85 text-slate-900 border-slate-200'
            }`}
            style={{
              boxShadow: '0 0 50px -10px rgb(var(--accent-main) / 0.4)',
            }}
            dir={language === 'ar' ? 'rtl' : 'ltr'}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-bold">{t.streakHub}</h2>
              <button
                onClick={onClose}
                className={`p-2 rounded-3xl transition-colors ${isDark ? 'hover:bg-white/10' : 'hover:bg-slate-200/70'}`}
              >
                <X size={24} />
              </button>
            </div>

            {/* Tabs */}
            <div
              className={`flex space-x-1 mb-6 rounded-3xl p-1 ${isDark ? 'bg-white/5' : 'bg-slate-100'}`}
            >
              <button
                onClick={() => setView('status')}
                className={`flex-1 py-2 px-4 rounded-2xl transition-colors ${
                  view === 'status'
                    ? 'text-white'
                    : isDark
                      ? 'text-gray-300 hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                }`}
                style={
                  view === 'status'
                    ? { backgroundColor: 'rgb(var(--accent-main))' }
                    : {}
                }
              >
                {t.status}
              </button>
              <button
                onClick={() => setView('levels')}
                className={`flex-1 py-2 px-4 rounded-2xl transition-colors ${
                  view === 'levels'
                    ? 'text-white'
                    : isDark
                      ? 'text-gray-300 hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                }`}
                style={
                  view === 'levels'
                    ? { backgroundColor: 'rgb(var(--accent-main))' }
                    : {}
                }
              >
                {t.levels}
              </button>
            </div>

            {/* Content */}
            <AnimatePresence mode="wait">
              {view === 'status' ? (
                <motion.div
                  key="status"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-6"
                >
                  {/* Current Streak */}
                  <div className="text-center">
                    <div className={`text-8xl mb-4 ${currentLevel.color}`}>
                      {currentLevel.icon}
                    </div>
                    <h3 className="text-4xl font-bold mb-2">
                      {streak} {t.daysLabel(streak)}
                    </h3>
                    <p
                      className={`text-xl ${isDark ? 'text-gray-300' : 'text-slate-600'}`}
                    >
                      {greetingBefore}
                      <span className="bg-clip-text text-transparent bg-gradient-to-r from-orange-400 via-yellow-500 to-orange-500 font-bold animate-pulse">
                        {displayName}
                      </span>
                      {greetingAfter}
                    </p>
                  </div>

                  {/* 7-Day History */}
                  <div
                    className={`rounded-3xl p-4 ${isDark ? 'bg-white/5' : 'bg-white/70 border border-slate-200'}`}
                  >
                    <h4 className="font-semibold mb-3">{t.sevenDayHistory}</h4>
                    <div className="grid grid-cols-7 gap-2">
                      {historyData.map((day) => (
                        <div key={day.date} className="text-center">
                          <div className="text-2xl">{day.icon}</div>
                          <div
                            className={`text-xs ${isDark ? 'text-gray-400' : 'text-slate-500'}`}
                          >
                            {day.day}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recovery Status */}
                  <div
                    className={`rounded-3xl p-4 ${isDark ? 'bg-white/5' : 'bg-white/70 border border-slate-200'}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">🛡️</span>
                        <div>
                          <p className="font-semibold">{t.weeklyRecovery}</p>
                          <p
                            className={`text-sm ${isDark ? 'text-gray-400' : 'text-slate-600'}`}
                          >
                            {t.weeklyRecoveryDesc}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-sm ${recoveryAvailable ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}
                      >
                        {recoveryAvailable ? t.available : t.used}
                      </span>
                    </div>
                  </div>

                  {/* How It Works */}
                  <div
                    className={`rounded-3xl p-4 ${isDark ? 'bg-white/5' : 'bg-white/70 border border-slate-200'}`}
                  >
                    <h4 className="font-semibold mb-3">{t.howItWorks}</h4>
                    <ul
                      className={`space-y-2 text-sm ${isDark ? 'text-gray-300' : 'text-slate-700'}`}
                    >
                      {t.howItWorksItems.map((item, i) => (
                        <li key={i}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="levels"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="grid gap-4"
                >
                  {levels.map((level, index) => (
                    <motion.div
                      key={level.key}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`p-4 rounded-3xl border transition-all ${
                        currentLevel.level === index + 1
                          ? `${level.bg} shadow-lg`
                          : isDark
                            ? 'bg-white/5 border-white/10'
                            : 'bg-white/70 border-slate-200'
                      }`}
                      style={
                        currentLevel.level === index + 1
                          ? { borderColor: 'rgb(var(--accent-main) / 0.5)' }
                          : {}
                      }
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`text-3xl ${level.color}`}
                          style={
                            currentLevel.level === index + 1
                              ? { color: 'rgb(var(--accent-main))' }
                              : {}
                          }
                        >
                          {level.icon}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h4
                              className={`font-bold ${level.color}`}
                              style={
                                currentLevel.level === index + 1
                                  ? { color: 'rgb(var(--accent-main))' }
                                  : {}
                              }
                            >
                              {t.levelNames[index]}
                            </h4>
                            <span
                              className={`text-sm ${isDark ? 'text-gray-400' : 'text-slate-500'}`}
                            >
                              {t.ranges[index]}
                            </span>
                          </div>
                          <p
                            className={`text-sm mt-1 text-start ${isDark ? 'text-gray-300' : 'text-slate-700'}`}
                          >
                            {t.levelDescriptions[index]}
                          </p>
                        </div>
                        {currentLevel.level === index + 1 && (
                          <div className="text-green-400 text-xl">✓</div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default StreakModal;

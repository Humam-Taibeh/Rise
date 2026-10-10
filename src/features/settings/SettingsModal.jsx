/**
 * Settings dialog. Every control except the display name saves immediately;
 * the display name saves with the Save button.
 */

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getTranslation } from '../../i18n/translations.js';
import ThemeColorPicker from './ThemeColorPicker.jsx';
import CustomColorPicker from './CustomColorPicker.jsx';

const DISPLAY_NAME_MAX_LENGTH = 50;

const TABS = [
  { id: 'profile', label: 'Profile', icon: '👤' },
  { id: 'appearance', label: 'Theme', icon: '✨' },
  { id: 'interface', label: 'Layout', icon: '📏' },
  { id: 'data', label: 'Data', icon: '💾' },
];

const tabVariants = {
  enter: { opacity: 0, y: 10 },
  center: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
};

const optionClass = (selected) =>
  `app-card-slim px-3 py-2.5 rounded-lg font-bold text-xs border-2 transition-all text-center ${
    selected
      ? 'border-accent-main/50 bg-accent-main/10 text-accent-main'
      : 'border-slate-200/60 dark:border-slate-600/30 text-slate-700 dark:text-slate-300 hover:bg-accent-main/5 hover:border-accent-main/40'
  }`;

const Section = ({ label, children, delay = 0.1 }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="app-card p-4 border-accent-main/30"
  >
    <p className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-2.5 flex items-center gap-2">
      {label}
    </p>
    {children}
  </motion.div>
);

const SettingsModal = ({
  isOpen,
  onClose,
  settings,
  onChange,
  onReset,
  onExport,
  onLogout,
  saveError,
}) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [nameDraft, setNameDraft] = useState(settings.displayName);
  const t = (key) => getTranslation(settings.language, key);

  useEffect(() => {
    if (isOpen) setNameDraft(settings.displayName);
  }, [isOpen, settings.displayName]);

  const handleSave = async () => {
    if (nameDraft.trim() !== settings.displayName) {
      await onChange({ displayName: nameDraft.trim() });
    }
    onClose();
  };

  const isDark = settings.themeMode === 'dark';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 flex items-center justify-center p-4 z-50 backdrop-blur-md"
          onClick={onClose}
          style={{
            backgroundColor: isDark
              ? 'rgba(0, 0, 0, 0.6)'
              : 'rgba(0, 0, 0, 0.25)',
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-title"
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="app-card-accent w-full max-w-2xl max-h-[84vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="relative px-6 py-6 flex justify-between items-center border-b border-accent-main/30">
              <div>
                <h2
                  id="settings-title"
                  className="text-2xl font-black text-slate-900 dark:text-white tracking-tight"
                >
                  {t('settings')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-bold mt-0.5 uppercase tracking-widest">
                  Personalize your experience
                </p>
              </div>
              <div className="flex items-center gap-2">
                <motion.button
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() =>
                    onChange({ themeMode: isDark ? 'light' : 'dark' })
                  }
                  title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
                  aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
                  className="app-card-slim text-lg p-2 rounded-lg transition-all hover:bg-accent-main/10 border border-transparent hover:border-accent-main/30"
                >
                  {isDark ? '☀️' : '🌙'}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.2, rotate: 90 }}
                  whileTap={{ scale: 0.85 }}
                  onClick={onClose}
                  aria-label="Close settings"
                  className="app-card-slim text-xl text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-2 rounded-lg transition-all border border-transparent hover:border-accent-main/30"
                >
                  ✕
                </motion.button>
              </div>
            </div>

            {/* Tabs */}
            <div
              role="tablist"
              className="flex border-b border-accent-main/30 gap-1.5 px-3 py-3 app-card-slim"
            >
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 relative px-2 py-3 rounded-xl font-bold transition-all border-2 ${
                    activeTab === tab.id
                      ? 'border-accent-main/50 bg-accent-main/10'
                      : 'border-slate-200/60 dark:border-slate-600/30 hover:border-accent-main/40 hover:bg-accent-main/5'
                  }`}
                >
                  <div className="flex flex-col items-center gap-0.5">
                    <span className="text-xl" aria-hidden="true">
                      {tab.icon}
                    </span>
                    <span
                      className={`text-xs font-black uppercase tracking-widest ${
                        activeTab === tab.id
                          ? 'text-accent-main'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {tab.label}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto min-h-[320px]">
              <div className="px-7 py-7">
                <AnimatePresence mode="wait">
                  {activeTab === 'profile' && (
                    <motion.div
                      key="profile"
                      variants={tabVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      className="space-y-3.5"
                    >
                      <Section label={`👤 ${t('displayName')}`}>
                        <input
                          type="text"
                          value={nameDraft}
                          maxLength={DISPLAY_NAME_MAX_LENGTH}
                          onChange={(e) => setNameDraft(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                          placeholder={t('enterYourName')}
                          aria-label={t('displayName')}
                          className={`w-full rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-accent-main/50 transition-all text-sm font-semibold border ${
                            isDark
                              ? 'bg-gray-800/60 border-gray-600/40 text-white'
                              : 'bg-white border-gray-300 text-slate-900'
                          }`}
                        />
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium">
                          Used in your daily greeting
                        </p>
                      </Section>

                      <Section label={`🌐 ${t('language')}`} delay={0.2}>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            { code: 'en', label: 'English' },
                            { code: 'ar', label: 'العربية' },
                          ].map((lang) => (
                            <button
                              key={lang.code}
                              onClick={() => onChange({ language: lang.code })}
                              aria-pressed={settings.language === lang.code}
                              className={optionClass(
                                settings.language === lang.code
                              )}
                            >
                              {lang.label}
                            </button>
                          ))}
                        </div>
                      </Section>
                    </motion.div>
                  )}

                  {activeTab === 'appearance' && (
                    <motion.div
                      key="appearance"
                      variants={tabVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      className="space-y-3.5"
                    >
                      <Section label="🌓 Theme Mode">
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            { mode: 'dark', label: 'Dark', icon: '🌙' },
                            { mode: 'light', label: 'Light', icon: '☀️' },
                          ].map((item) => (
                            <button
                              key={item.mode}
                              onClick={() => onChange({ themeMode: item.mode })}
                              aria-pressed={settings.themeMode === item.mode}
                              className={optionClass(
                                settings.themeMode === item.mode
                              )}
                            >
                              <div className="text-lg" aria-hidden="true">
                                {item.icon}
                              </div>
                              <div className="mt-0.5">{item.label}</div>
                            </button>
                          ))}
                        </div>
                      </Section>

                      <Section label={`🎨 ${t('themeColor')}`} delay={0.2}>
                        <ThemeColorPicker
                          selectedColor={settings.themeColor}
                          onColorSelect={(color) =>
                            onChange({ themeColor: color })
                          }
                        />
                        <CustomColorPicker
                          label={t('customColor')}
                          customColor={settings.customColor}
                          selected={settings.themeColor === 'custom'}
                          onApply={(color) =>
                            onChange({
                              themeColor: 'custom',
                              customColor: color,
                            })
                          }
                        />
                      </Section>
                    </motion.div>
                  )}

                  {activeTab === 'interface' && (
                    <motion.div
                      key="interface"
                      variants={tabVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      className="space-y-3.5"
                    >
                      <Section label={`📏 ${t('interfaceScale')}`}>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { scale: 'small', label: t('small'), icon: '📱' },
                            { scale: 'medium', label: t('medium'), icon: '💻' },
                            { scale: 'large', label: t('large'), icon: '🖥️' },
                          ].map((item) => (
                            <button
                              key={item.scale}
                              onClick={() => onChange({ uiScale: item.scale })}
                              aria-pressed={settings.uiScale === item.scale}
                              className={optionClass(
                                settings.uiScale === item.scale
                              )}
                            >
                              <div className="text-sm" aria-hidden="true">
                                {item.icon}
                              </div>
                              <div className="mt-0.5">{item.label}</div>
                            </button>
                          ))}
                        </div>
                      </Section>
                    </motion.div>
                  )}

                  {activeTab === 'data' && (
                    <motion.div
                      key="data"
                      variants={tabVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      className="space-y-3.5"
                    >
                      <Section label="📥 Export">
                        <p className="text-xs text-slate-600 dark:text-slate-400 mb-3 font-medium">
                          Download your settings and tasks as a JSON file.
                        </p>
                        <button
                          onClick={onExport}
                          className="app-card-accent w-full px-3 py-2.5 rounded-lg font-bold text-xs transition-all text-slate-900 dark:text-white"
                        >
                          ⬇️ Download
                        </button>
                      </Section>

                      <Section label="☁️ Sync" delay={0.2}>
                        <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                          Settings and tasks are stored in your account, so they
                          follow you to any device you sign in on.
                        </p>
                      </Section>

                      <Section label={`↺ ${t('resetApp')}`} delay={0.3}>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mb-3 font-medium">
                          Restore the default name, theme, language and layout.
                          Your tasks are not affected.
                        </p>
                        <button
                          onClick={onReset}
                          className={optionClass(false)}
                        >
                          ↺ Reset settings
                        </button>
                      </Section>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {saveError && (
              <p
                role="alert"
                className="px-6 py-2 text-xs font-semibold text-red-500 border-t border-accent-main/30"
              >
                {saveError}
              </p>
            )}

            {/* Footer */}
            <div className="border-t border-accent-main/30 px-6 py-4 flex gap-2 app-card-slim">
              <motion.button
                whileHover={{ scale: 1.03, y: -3 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSave}
                className="app-card-accent flex-1 px-3 py-2.5 rounded-lg font-bold text-xs transition-all shadow-lg text-slate-900 dark:text-white"
              >
                ✓ {t('saveChanges')}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={onLogout}
                className="app-card-slim px-3 py-2.5 rounded-lg font-bold text-xs transition-all border-2 shadow-lg border-slate-200/60 dark:border-slate-600/30 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50"
              >
                🚪 {t('logOut')}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SettingsModal;

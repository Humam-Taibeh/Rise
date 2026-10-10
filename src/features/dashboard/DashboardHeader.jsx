/**
 * Dashboard header: logo, greeting, streak and settings.
 */

import { useTheme } from '../../theme/ThemeContext.jsx';
import HeaderLogo from './HeaderLogo.jsx';
import HeaderGreeting from './HeaderGreeting.jsx';
import HeaderStats from './HeaderStats.jsx';

const DashboardHeader = ({
  sizes,
  greeting,
  streak,
  currentLevel,
  onSettingsClick,
  onStreakClick,
}) => {
  const { isDark } = useTheme();

  return (
    <header
      className={`w-full grid grid-cols-1 md:grid-cols-3 gap-4 items-center relative z-10 ${sizes.container} bg-transparent backdrop-blur-2xl border-b ${
        isDark ? 'border-blue-500/20' : 'border-blue-400/30'
      }`}
    >
      <HeaderLogo size={sizes.logo} markSize={sizes.mark} />
      <HeaderGreeting phrase={greeting} size={sizes.greeting} />
      <HeaderStats
        streak={streak}
        currentLevel={currentLevel}
        onSettingsClick={onSettingsClick}
        onStreakClick={onStreakClick}
      />
    </header>
  );
};

export default DashboardHeader;

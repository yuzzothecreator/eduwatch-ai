'use client';

import { useTheme } from './theme-provider';
import { IconSun, IconMoon } from './icons';

export default function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`}
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
    >
      <span className={`theme-toggle-thumb ${isDark ? 'dark' : 'light'}`}>
        {isDark ? <IconMoon size={14} /> : <IconSun size={14} />}
      </span>
      <span className="theme-toggle-track-icon light"><IconSun size={12} /></span>
      <span className="theme-toggle-track-icon dark"><IconMoon size={12} /></span>
    </button>
  );
}

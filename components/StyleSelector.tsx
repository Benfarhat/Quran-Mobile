import React from 'react';
import { useSettings, Theme } from '../contexts/SettingsContext';
import { useI18n } from '../contexts/I18nContext';

const SunIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
);

const MoonIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
    </svg>
);

const DesktopIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
);


const ThemeSelector: React.FC = () => {
  const { theme, setTheme } = useSettings();
  const { t } = useI18n();
  
  const themes: { key: Theme; label: string, icon: React.ReactNode }[] = [
    { key: 'light', label: t('theme_light', 'Light'), icon: <SunIcon /> },
    { key: 'dark', label: t('theme_dark', 'Dark'), icon: <MoonIcon /> },
    { key: 'system', label: t('theme_system', 'System'), icon: <DesktopIcon /> },
  ];

  const getButtonClass = (themeKey: Theme) => {
    const baseClass = "w-full px-3 py-2 text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800 flex flex-col items-center justify-center space-y-1.5 rounded-lg";
    if (theme === themeKey) {
      return `${baseClass} bg-emerald-600 text-white shadow-md`;
    }
    return `${baseClass} bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600`;
  };

  return (
    <div className="grid grid-cols-3 gap-3">
      {themes.map(({ key, label, icon }) => (
        <button
          key={key}
          type="button"
          onClick={() => setTheme(key)}
          className={getButtonClass(key)}
          aria-pressed={theme === key}
        >
          {icon}
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
};

export default ThemeSelector;

import React from 'react';
import { useI18n } from '../contexts/I18nContext';
import { NavigationMode } from '../types';

interface NavigationModeSelectorProps {
  currentMode: NavigationMode;
  onSelectMode: (mode: NavigationMode) => void;
}

const NavigationModeSelector: React.FC<NavigationModeSelectorProps> = ({ currentMode, onSelectMode }) => {
  const { t } = useI18n();

  const modes: { key: NavigationMode; label: string }[] = [
    { key: 'surah', label: t('surah_nav_label', 'Surah') },
    { key: 'juz', label: t('juz_nav_label', 'Juz\'') },
    { key: 'hizb', label: t('hizb_nav_label', 'Hizb') },
    { key: 'page', label: t('page_nav_label', 'Page') },
    { key: 'bookmark', label: t('bookmark_nav_label', 'Bookmark') },
  ];

  const getButtonClass = (mode: NavigationMode) => {
    const baseClasses = `relative px-4 py-2 text-sm sm:text-base font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 focus:z-10`;
    if (currentMode === mode) {
      return `${baseClasses} bg-emerald-600 text-white shadow-md`;
    }
    return `${baseClasses} bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700`;
  };

  return (
    <div className="flex justify-center">
      <div className="inline-flex w-full sm:w-auto rounded-lg shadow-sm" role="group">
        {modes.map(({ key, label }, index) => (
          <button
            key={key}
            type="button"
            onClick={() => onSelectMode(key)}
            className={`${getButtonClass(key)} ${index === 0 ? 'rounded-l-lg' : ''} ${index === modes.length - 1 ? 'rounded-r-lg' : ''} ${index > 0 ? 'border-l border-emerald-700/20' : ''}`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default NavigationModeSelector;
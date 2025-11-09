import React from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { useI18n } from '../contexts/I18nContext';
import { PageStyle } from '../types';

const PageStyleSelector: React.FC = () => {
  const { pageStyle, setPageStyle } = useSettings();
  const { t } = useI18n();
  
  const styles: { key: PageStyle; label: string }[] = [
    { key: 'Hafs', label: 'Hafs' },
    { key: 'Warsh', label: 'Warsh' },
    { key: 'Tajweed', label: 'Tajweed' },
  ];

  const getButtonClass = (styleKey: PageStyle) => {
    const baseClass = "w-full px-3 py-2 text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800 rounded-lg";
    if (pageStyle === styleKey) {
      return `${baseClass} bg-emerald-600 text-white shadow-md`;
    }
    return `${baseClass} bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600`;
  };

  return (
    <div className="grid grid-cols-3 gap-3">
      {styles.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          onClick={() => setPageStyle(key)}
          className={getButtonClass(key)}
          aria-pressed={pageStyle === key}
        >
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
};

export default PageStyleSelector;
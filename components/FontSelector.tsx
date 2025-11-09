import React from 'react';
import { useSettings, QuranFont } from '../contexts/SettingsContext';

const FontSelector: React.FC = () => {
  const { quranFont, setQuranFont } = useSettings();
  const fonts: QuranFont[] = ['Default', 'Amiri', 'Lateef', 'Scheherazade', 'Reem Kufi', 'Tajawal', 'IndoPak', 'Tajweed'];

  const getButtonClass = (font: QuranFont) => {
    const baseClass = `w-full px-3 py-2 text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800 rounded-lg`;
    if (quranFont === font) {
      return `${baseClass} bg-emerald-600 text-white shadow-md`;
    }
    return `${baseClass} bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600`;
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {fonts.map((font) => (
        <button
          key={font}
          type="button"
          onClick={() => setQuranFont(font)}
          className={getButtonClass(font)}
        >
          {font}
        </button>
      ))}
    </div>
  );
};

export default FontSelector;

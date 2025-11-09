import React from 'react';
import { useI18n, Locale } from '../contexts/I18nContext';

const LanguageSelector: React.FC = () => {
  const { locale, setLocale } = useI18n();
  
  const languages: { code: Locale; name: string }[] = [
    { code: 'en', name: 'English' },
    { code: 'fr', name: 'Français' },
    { code: 'de', name: 'Deutsch' },
    { code: 'es', name: 'Español' },
    { code: 'it', name: 'Italiano' },
    { code: 'pt', name: 'Português' },
    { code: 'ru', name: 'Русский' },
    { code: 'ar', name: 'العربية' },
    { code: 'zh', name: '中文' },
    { code: 'ur', name: 'اردو' },
  ];

  const getButtonClass = (code: Locale) => {
    const baseClass = `w-full px-3 py-2 text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800 rounded-lg`;
    if (locale === code) {
      return `${baseClass} bg-emerald-600 text-white shadow-md`;
    }
    return `${baseClass} bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600`;
  };

  return (
    <div className="grid grid-cols-2 gap-2">
      {languages.map(({ code, name }) => (
        <button
          key={code}
          type="button"
          onClick={() => setLocale(code)}
          className={getButtonClass(code)}
          dir={code === 'ar' || code === 'ur' ? 'rtl' : 'ltr'}
        >
          {name}
        </button>
      ))}
    </div>
  );
};

export default LanguageSelector;

import React from 'react';
import { Surah } from '../types';
import { useI18n } from '../contexts/I18nContext';

interface SurahListProps {
  surahs: Surah[];
  onSelectSurah: (surah: Surah) => void;
  loading: boolean;
  error: string | null;
}

const LoadingSkeleton: React.FC = () => {
  return (
    <div className="animate-pulse bg-white dark:bg-slate-800 p-4 flex items-center justify-between space-x-4 rounded-lg shadow-md">
        <div className="flex items-center space-x-4">
            <div className="bg-slate-200 dark:bg-slate-700 h-10 w-10 rounded-full"></div>
            <div>
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-24 mb-2"></div>
                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-32"></div>
            </div>
        </div>
        <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-16"></div>
    </div>
  );
}

const SurahList: React.FC<SurahListProps> = ({ surahs, onSelectSurah, loading, error }) => {
  const { t, direction } = useI18n();
  
  if (loading) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 12 }).map((_, i) => <LoadingSkeleton key={i} />)}
        </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-10 px-4">
        <p className="text-red-500 bg-red-100 dark:bg-red-900/50 p-4 rounded-lg">{error}</p>
      </div>
    );
  }

  const surahButtonClasses = `w-full text-left bg-white dark:bg-slate-800 p-4 hover:bg-emerald-50 dark:hover:bg-slate-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 rounded-lg shadow-md hover:shadow-lg`;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
      {surahs.map((surah) => (
        <button
          key={surah.id}
          onClick={() => onSelectSurah(surah)}
          className={surahButtonClasses}
        >
          <div className={`flex items-center justify-between space-x-4 ${direction === 'rtl' ? 'space-x-reverse' : ''}`}>
            <div className={`flex items-center space-x-4 ${direction === 'rtl' ? 'space-x-reverse' : ''}`}>
              <span className="flex items-center justify-center h-10 w-10 bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold text-sm rounded-full">
                {surah.id}
              </span>
              <div>
                <p className={`font-bold text-slate-800 dark:text-slate-100 ${direction === 'rtl' ? 'text-right' : 'text-left'}`}>{surah.name_simple}</p>
                <p className={`text-sm text-slate-500 dark:text-slate-400 ${direction === 'rtl' ? 'text-right' : 'text-left'}`}>
                  {surah.translated_name.name} • {surah.verses_count} {t('verses_label')}
                </p>
              </div>
            </div>
            <div className="flex flex-col items-end">
                <p className="font-arabic text-xl text-emerald-700 dark:text-emerald-400">{surah.name_arabic}</p>
                <span className="text-xs font-medium text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full mt-1">
                  {t('page_short_label', 'p. {number}').replace('{number}', surah.pages[0].toString())}
                </span>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
};

export default SurahList;
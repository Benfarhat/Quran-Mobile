import React, { useState, useEffect } from 'react';
import { Juz, SurahInfo, VersePageMap, JuzData } from '../types';
import { fetchJuzData, fetchSurahInfo } from '../services/quranApi';
import { useI18n } from '../contexts/I18nContext';

interface JuzListProps {
  onSelectJuz: (juz: JuzData) => void;
}

const LoadingSkeleton: React.FC = () => {
  return (
    <div className="animate-pulse bg-white dark:bg-slate-800 p-4 flex items-center justify-between space-x-4 rounded-lg shadow-md">
        <div className="flex items-center space-x-4">
            <div className="bg-slate-200 dark:bg-slate-700 h-10 w-10 rounded-full"></div>
            <div>
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-24 mb-2"></div>
                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-32"></div>
                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-28 mt-2"></div>
            </div>
        </div>
    </div>
  );
}

const JuzList: React.FC<JuzListProps> = ({ onSelectJuz }) => {
    const [juzs, setJuzs] = useState<JuzData[]>([]);
    const [surahInfo, setSurahInfo] = useState<SurahInfo | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const { t, direction, locale } = useI18n();

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                setError(null);
                const [fetchedJuzs, fetchedSurahInfo] = await Promise.all([
                    fetchJuzData(),
                    fetchSurahInfo(),
                ]);
                setJuzs(fetchedJuzs);
                setSurahInfo(fetchedSurahInfo);
            } catch (err) {
                setError(t('juz_list_error', 'Failed to load Juz\'.'));
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [t]);

    const getJuzDetails = (juz: JuzData) => {
        if (!surahInfo) return { pageRange: '', surahRange: '' };

        const [startSurahNum, startVerseNum] = juz.start_verse_key.split(':').map(Number);
        const [endSurahNum, endVerseNum] = juz.end_verse_key.split(':').map(Number);
        
        const startSurahName = (locale === 'ar' || locale === 'ur') ? surahInfo[startSurahNum]?.name_arabic : surahInfo[startSurahNum]?.name_simple || '';
        const endSurahName = (locale === 'ar' || locale === 'ur') ? surahInfo[endSurahNum]?.name_arabic : surahInfo[endSurahNum]?.name_simple || '';
        
        const pageRange = t('page_range_label', 'Page {start} - {end}').replace('{start}', juz.start_page.toString()).replace('{end}', juz.end_page.toString());
        
        const surahRange = startSurahNum === endSurahNum
            ? `${startSurahName} ${startVerseNum}-${endVerseNum}`
            : t('surah_range_label', '{startSurah}:{startVerse} - {endSurah}:{endVerse}')
                .replace('{startSurah}', startSurahName)
                .replace('{startVerse}', startVerseNum.toString())
                .replace('{endSurah}', endSurahName)
                .replace('{endVerse}', endVerseNum.toString());
            
        return { pageRange, surahRange };
    };

    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 30 }).map((_, i) => <LoadingSkeleton key={i} />)}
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

    const juzButtonClasses = `w-full text-left bg-white dark:bg-slate-800 p-4 hover:bg-emerald-50 dark:hover:bg-slate-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 rounded-lg shadow-sm hover:shadow-lg`;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {juzs.map((juz) => {
                const { pageRange, surahRange } = getJuzDetails(juz);
                return (
                    <button
                        key={juz.juz_number}
                        onClick={() => onSelectJuz(juz)}
                        className={juzButtonClasses}
                    >
                        <div className={`flex items-start justify-between space-x-4 ${direction === 'rtl' ? 'space-x-reverse' : ''}`}>
                            <div className={`flex items-start space-x-4 ${direction === 'rtl' ? 'space-x-reverse' : ''}`}>
                                <span className="flex-shrink-0 flex items-center justify-center h-10 w-10 bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold text-sm rounded-full">
                                    {juz.juz_number}
                                </span>
                                <div className={`${direction === 'rtl' ? 'text-right' : 'text-left'}`}>
                                    <p className={`font-bold text-slate-800 dark:text-slate-100`}>
                                        {t('juz_title', 'Juz\' {number}').replace('{number}', juz.juz_number.toString())}
                                    </p>
                                    <p className={`text-xs text-slate-500 dark:text-slate-400 mt-1`}>
                                        {pageRange}
                                    </p>
                                    <p className={`text-xs text-slate-500 dark:text-slate-400`}>
                                        {surahRange}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </button>
                );
            })}
        </div>
    );
};

export default JuzList;
import React, { useState, useEffect } from 'react';
import { Hizb, HizbData, SurahInfo } from '../types';
import { fetchHizbData, fetchSurahInfo } from '../services/quranApi';
import { useI18n } from '../contexts/I18nContext';

interface HizbListProps {
  onSelectHizb: (hizb: Hizb) => void;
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

const HizbList: React.FC<HizbListProps> = ({ onSelectHizb }) => {
    const [hizbData, setHizbData] = useState<HizbData[]>([]);
    const [surahInfo, setSurahInfo] = useState<SurahInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { t, direction } = useI18n();

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                setError(null);
                const [fetchedHizbData, fetchedSurahInfo] = await Promise.all([
                    fetchHizbData(),
                    fetchSurahInfo()
                ]);
                setHizbData(fetchedHizbData);
                setSurahInfo(fetchedSurahInfo);
            } catch (err) {
                setError(t('juz_list_error', 'Failed to load Hizb data.'));
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [t]);

    const getHizbDetails = (hizb: HizbData) => {
        if (!surahInfo) return { pageRange: '', surahRange: '' };

        const { start_verse_key, end_verse_key, start_page, end_page } = hizb;
        
        const [startSurahNum, startVerseNum] = start_verse_key.split(':');
        const [endSurahNum, endVerseNum] = end_verse_key.split(':');
        
        const startSurahName = surahInfo[parseInt(startSurahNum, 10)]?.name_simple || '';
        const endSurahName = surahInfo[parseInt(endSurahNum, 10)]?.name_simple || '';
        
        const pageRange = t('page_range_label', 'Page {start} - {end}')
            .replace('{start}', start_page.toString())
            .replace('{end}', end_page.toString());

        const surahRange = t('surah_range_label', '{startSurah}:{startVerse} - {endSurah}:{endVerse}')
            .replace('{startSurah}', startSurahName)
            .replace('{startVerse}', startVerseNum)
            .replace('{endSurah}', endSurahName)
            .replace('{endVerse}', endVerseNum);
            
        return { pageRange, surahRange };
    };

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

    const buttonClasses = `w-full text-left bg-white dark:bg-slate-800 p-4 hover:bg-emerald-50 dark:hover:bg-slate-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 rounded-lg shadow-md hover:shadow-lg`;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {hizbData.map((hizb) => {
                const { pageRange, surahRange } = getHizbDetails(hizb);
                return (
                    <button
                        key={hizb.hizb_number}
                        onClick={() => onSelectHizb({ id: hizb.hizb_number, hizb_number: hizb.hizb_number })}
                        className={buttonClasses}
                    >
                         <div className={`flex items-start justify-between space-x-4 ${direction === 'rtl' ? 'space-x-reverse' : ''}`}>
                            <div className={`flex items-start space-x-4 ${direction === 'rtl' ? 'space-x-reverse' : ''}`}>
                                <span className="flex-shrink-0 flex items-center justify-center h-10 w-10 bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold text-sm rounded-full">
                                    {hizb.hizb_number}
                                </span>
                                <div className={`${direction === 'rtl' ? 'text-right' : 'text-left'}`}>
                                    <p className={`font-bold text-slate-800 dark:text-slate-100`}>
                                        {t('hizb_nav_label', 'Hizb')} {hizb.hizb_number}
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

export default HizbList;
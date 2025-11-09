import React, { useState, useEffect, useMemo } from 'react';
import { useI18n } from '../contexts/I18nContext';
import { useSettings } from '../contexts/SettingsContext';
import { fetchVersePageMap, fetchHizbData } from '../services/quranApi';
import { VersePageMap, HizbData } from '../types';

interface PageViewProps {
  onSelectPage: (page: { page_number: number }) => void;
}

const StarIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-400" viewBox="0 0 20 20" fill="currentColor">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
);


const PageView: React.FC<PageViewProps> = ({ onSelectPage }) => {
    const { t } = useI18n();
    const { bookmarks } = useSettings();
    const [selectedPage, setSelectedPage] = useState(1);
    const [inputValue, setInputValue] = useState('1');
    
    const [versePageMap, setVersePageMap] = useState<VersePageMap | null>(null);
    const [hizbData, setHizbData] = useState<HizbData[] | null>(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [verseMap, hizbMap] = await Promise.all([
                    fetchVersePageMap(),
                    fetchHizbData()
                ]);
                setVersePageMap(verseMap);
                setHizbData(hizbMap);
            } catch (error) {
                console.error("Failed to load page navigation data:", error);
            }
        };
        loadData();
    }, []);

    const bookmarkedPages = useMemo(() => {
        if (!bookmarks || !versePageMap) return new Set();
        const pages = new Set<number>();
        for (const bookmark of bookmarks) {
            const verseKey = `${bookmark.surah}:${bookmark.verse}`;
            const page = versePageMap[verseKey];
            if (page) {
                pages.add(page);
            }
        }
        return pages;
    }, [bookmarks, versePageMap]);

    const hizbStartPages = useMemo(() => {
        if (!hizbData) return new Map();
        const map = new Map<number, number>();
        for (const hizb of hizbData) {
            map.set(hizb.start_page, hizb.hizb_number);
        }
        return map;
    }, [hizbData]);
    
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setInputValue(value);
        const numValue = parseInt(value, 10);
        if (!isNaN(numValue) && numValue >= 1 && numValue <= 604) {
            setSelectedPage(numValue);
        }
    };
    
    const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(e.target.value, 10);
        setSelectedPage(value);
        setInputValue(value.toString());
    };

    const handleGoToPage = () => {
        onSelectPage({ page_number: selectedPage });
    };

    const pageInfo = useMemo(() => {
        const hasBookmark = bookmarkedPages.has(selectedPage);
        const hizbStartNumber = hizbStartPages.get(selectedPage);
        
        if (!hasBookmark && !hizbStartNumber) return null;

        return (
            <div className="flex flex-col items-center space-y-2 text-sm text-slate-500 dark:text-slate-400">
                {hasBookmark && (
                    <div className="flex items-center gap-2">
                       <StarIcon />
                        <span>{t('page_contains_bookmark', 'Contains a bookmarked verse')}</span>
                    </div>
                )}
                {hizbStartNumber && (
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {t('start_of_hizb', 'Start of Hizb {number}').replace('{number}', hizbStartNumber.toString())}
                    </span>
                )}
            </div>
        )

    }, [selectedPage, bookmarkedPages, hizbStartPages, t]);

    const containerClasses = "max-w-lg mx-auto bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-xl shadow-lg space-y-6";
    const inputClasses = "w-full text-center text-lg p-2 bg-slate-100 dark:bg-slate-700 border-2 border-transparent focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 rounded-md";
    const buttonClasses = "w-full sm:w-auto px-8 py-3 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800 transition-all duration-200 shadow-md";

    return (
        <div className={containerClasses}>
            <div className="text-center">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">{t('page_nav_label', 'Page')}</h2>
                <p className="text-slate-500 dark:text-slate-400">{t('page_input_label', 'Enter page number (1-604)')}</p>
            </div>
            
            <div className="space-y-4">
                <input
                    type="number"
                    min="1"
                    max="604"
                    value={inputValue}
                    onChange={handleInputChange}
                    aria-label={t('page_nav_label', 'Page')}
                    className={inputClasses}
                />
                 <input
                    type="range"
                    min="1"
                    max="604"
                    value={selectedPage}
                    onChange={handleSliderChange}
                    className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
            </div>
            
            <div className="min-h-[48px] flex items-center justify-center">
                {pageInfo}
            </div>
            
            <div className="text-center">
                <button
                    onClick={handleGoToPage}
                    className={buttonClasses}
                >
                    {t('go_to_page_label', 'Go to Page')} {selectedPage}
                </button>
            </div>
        </div>
    );
};

export default PageView;

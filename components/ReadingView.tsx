import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Verse, TajweedVerse, ReadingMode, Surah, VersePageMap, DisplayMode } from '../types';
import { 
    fetchVersesForSurah, 
    fetchTajweedForSurah,
    fetchLocalTranslation,
    fetchVersesByJuz,
    fetchVersesByHizb,
    fetchVersesByPage,
    fetchVersePageMap,
} from '../services/quranApi';
import VerseCard from './VerseCard';
import TranslationModal from './TranslationModal';
import { useSettings } from '../contexts/SettingsContext';
import { useI18n } from '../contexts/I18nContext';
import QuranImageViewer from './QuranImageViewer';
import ChevronLeftIcon from './icons/ChevronLeftIcon';
import ChevronRightIcon from './icons/ChevronRightIcon';
import BookmarkIcon from './icons/BookmarkIcon';

interface ReadingViewProps {
  mode: ReadingMode;
  id: number;
  surahMap: Map<number, Surah>;
  scrollToVerseKey: string | null;
  onViewLoaded: () => void;
}

const LoadingSkeleton: React.FC = () => {
    return (
        <div className="animate-pulse bg-white dark:bg-slate-800 p-6 space-y-4 rounded-lg shadow-sm">
            <div className="flex justify-between items-center">
                <div className="h-6 w-24 bg-slate-200 dark:bg-slate-700 rounded"></div>
                <div className="h-8 w-8 bg-slate-200 dark:bg-slate-700 rounded-full"></div>
            </div>
            <div className="space-y-3 text-right">
                <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
                <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-5/6 ml-auto"></div>
            </div>
             <div className="space-y-2 pt-4">
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
            </div>
        </div>
    );
};

const ReadingView: React.FC<ReadingViewProps> = ({ mode, id, surahMap, scrollToVerseKey, onViewLoaded }) => {
    const [verses, setVerses] = useState<Verse[]>([]);
    const [tajweedVerses, setTajweedVerses] = useState<Record<string, TajweedVerse>>({});
    const [translations, setTranslations] = useState<Record<string, string>>({});
    const [versePageMap, setVersePageMap] = useState<VersePageMap | null>(null);
    const [pageToSurahData, setPageToSurahData] = useState<Map<number, Surah[]>>(new Map());
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isTranslationModalOpen, setIsTranslationModalOpen] = useState(false);
    const [selectedVerseForModal, setSelectedVerseForModal] = useState<Verse | null>(null);
    const [currentPage, setCurrentPage] = useState<number>(1);
    
    const [contentMode, setContentMode] = useState<ReadingMode>(mode);
    const [contentId, setContentId] = useState<number>(id);

    const { 
        selectedTranslation, 
        quranFont,
        quranFontSize,
        addBookmark, 
        removeBookmark, 
        isBookmarked,
        addPageBookmark,
        removePageBookmark,
        isPageBookmarked,
        updateReadingHistory,
        displayMode,
    } = useSettings();
    const { t, locale } = useI18n();
    const debounceTimeoutRef = useRef<number | null>(null);
    
    const prevDisplayModeRef = useRef<DisplayMode | undefined>(undefined);
    useEffect(() => {
        prevDisplayModeRef.current = displayMode;
    });
    const prevDisplayMode = prevDisplayModeRef.current;


    useEffect(() => {
        setContentMode(mode);
        setContentId(id);
    }, [mode, id]);
    
    useEffect(() => {
        const fetchAllData = async () => {
            try {
                setLoading(true);
                setError(null);
                setVerses([]);

                const map = versePageMap ?? await fetchVersePageMap();
                if (!versePageMap) setVersePageMap(map);

                let fetchedVerses: Verse[] = [];
                 switch(contentMode) {
                    case 'surah': fetchedVerses = await fetchVersesForSurah(contentId); break;
                    case 'juz': fetchedVerses = await fetchVersesByJuz(contentId); break;
                    case 'hizb': fetchedVerses = await fetchVersesByHizb(contentId); break;
                    case 'page': fetchedVerses = await fetchVersesByPage(contentId); break;
                }
                setVerses(fetchedVerses);

            } catch (err) {
                setError(t('verse_load_error', 'Failed to load verses. Please try again.'));
            } finally {
                setLoading(false);
            }
        };
        fetchAllData();
    }, [contentId, contentMode, t, versePageMap]);

    useEffect(() => {
        if (loading || !versePageMap) return;

        let initialPage = 1;
        if (mode === 'page') {
            initialPage = id;
        } else if (scrollToVerseKey && versePageMap[scrollToVerseKey]) {
            initialPage = versePageMap[scrollToVerseKey];
        } else if (verses.length > 0 && versePageMap[verses[0].verse_key]) {
            initialPage = versePageMap[verses[0].verse_key];
        }
        
        setCurrentPage(initialPage);
        
    }, [loading, verses, versePageMap, mode, id, scrollToVerseKey]);

    useEffect(() => {
        if (!versePageMap || surahMap.size === 0) return;

        const newPageToSurahData = new Map<number, Set<Surah>>();
        for (const [verseKey, page] of Object.entries(versePageMap)) {
            const surahId = parseInt(verseKey.split(':')[0], 10);
            const surah = surahMap.get(surahId);

            if (surah) {
                if (!newPageToSurahData.has(page)) {
                    newPageToSurahData.set(page, new Set());
                }
                newPageToSurahData.get(page)?.add(surah);
            }
        }
        
        const finalMap = new Map<number, Surah[]>();
        newPageToSurahData.forEach((surahSet, page) => {
            finalMap.set(page, Array.from(surahSet).sort((a,b) => a.id - b.id));
        });

        setPageToSurahData(finalMap);
    }, [versePageMap, surahMap]);

    useEffect(() => {
        const fetchAllTajweed = async () => {
             if (quranFont !== 'Tajweed' || verses.length === 0) return;
            const surahIds = new Set(verses.map(v => parseInt(v.verse_key.split(':')[0], 10)));
            if (surahIds.size > 0) {
                 try {
                    const tajweedPromises = [...surahIds].map((surahId: number) => fetchTajweedForSurah(surahId));
                    const tajweedResults = await Promise.all(tajweedPromises);
                    const tajweedMap = tajweedResults.flat().reduce((acc, v) => ({ ...acc, [v.verse_key]: v }), {});
                    setTajweedVerses(tajweedMap);
                } catch (err) {
                    console.error("Failed to fetch Tajweed data:", err);
                }
            }
        };
        fetchAllTajweed();
    }, [verses, quranFont]);

    useEffect(() => {
        const fetchAllTranslations = async () => {
            if (selectedTranslation?.file) {
                try {
                    const translationMap = await fetchLocalTranslation(selectedTranslation.file);
                    setTranslations(translationMap);
                } catch (err) {
                    console.error("Failed to fetch translation:", err);
                }
            }
        };
        fetchAllTranslations();
    }, [selectedTranslation]);

    useEffect(() => {
        if (scrollToVerseKey && !loading && displayMode === 'text') {
          const timer = setTimeout(() => {
            const element = document.getElementById(`verse-${scrollToVerseKey}`);
            if (element) {
              element.scrollIntoView({ behavior: 'smooth', block: 'center' });
              element.classList.add('ring-2', 'ring-emerald-500', 'dark:ring-emerald-400', 'ring-offset-2', 'dark:ring-offset-slate-900');
              setTimeout(() => {
                element.classList.remove('ring-2', 'ring-emerald-500', 'dark:ring-emerald-400', 'ring-offset-2', 'dark:ring-offset-slate-900');
              }, 2500);
              onViewLoaded();
            }
          }, 200);
          return () => clearTimeout(timer);
        }
    }, [scrollToVerseKey, loading, onViewLoaded, displayMode]);

    const debouncedUpdateHistory = useCallback((verse: Verse) => {
        if (debounceTimeoutRef.current) clearTimeout(debounceTimeoutRef.current);
        if (!verse.text_uthmani) return;
        debounceTimeoutRef.current = window.setTimeout(() => {
            const [surah, verseNum] = verse.verse_key.split(':').map(Number);
            const surahName = surahMap.get(surah)?.name_simple || `Surah ${surah}`;
            updateReadingHistory({ surah, verse: verseNum, surahName, verseText: verse.text_uthmani.substring(0, 150) });
        }, 1500);
    }, [surahMap, updateReadingHistory]);

    // START: IntersectionObserver for page and history tracking
    useEffect(() => {
        // This effect should only run when the verses are loaded and we are in text mode.
        if (loading || verses.length === 0 || displayMode !== 'text' || !versePageMap) return;

        const options = { root: null, rootMargin: "-40% 0px -40% 0px", threshold: 0.1 };

        const callback = (entries: IntersectionObserverEntry[]) => {
            for (const entry of entries) {
                if (entry.isIntersecting) {
                    const verseKey = entry.target.id.replace('verse-', '');
                    const verse = verses.find(v => v.verse_key === verseKey);
                    if (verse) {
                        // Update reading history
                        debouncedUpdateHistory(verse);
                        
                        // Update current page based on the visible verse
                        const pageOfVisibleVerse = versePageMap[verseKey];
                        // Use functional update to prevent re-triggering this effect unnecessarily
                        setCurrentPage(prevCurrentPage => {
                            if (pageOfVisibleVerse && pageOfVisibleVerse !== prevCurrentPage) {
                                return pageOfVisibleVerse;
                            }
                            return prevCurrentPage;
                        });
                        // We only care about the first visible verse, so we break the loop
                        break; 
                    }
                }
            }
        };

        const observer = new IntersectionObserver(callback, options);
        const verseElements = document.querySelectorAll('[id^="verse-"]');
        verseElements.forEach(el => observer.observe(el));

        // Cleanup function: disconnect the observer when the component unmounts or dependencies change
        return () => {
            observer.disconnect();
            if (debounceTimeoutRef.current) clearTimeout(debounceTimeoutRef.current);
        };
    // The dependency array is crucial. We remove `currentPage` to break the infinite loop.
    // `debouncedUpdateHistory` is stable thanks to useCallback.
    }, [verses, loading, debouncedUpdateHistory, displayMode, versePageMap]);
    // END: IntersectionObserver for page and history tracking
    
    useEffect(() => {
        if (prevDisplayMode === 'image' && displayMode === 'text') {
            if (contentMode !== 'page' || contentId !== currentPage) {
                setContentMode('page');
                setContentId(currentPage);
            }
        }
    }, [displayMode, prevDisplayMode, currentPage, contentMode, contentId]);

    const handleToggleBookmark = (verseKey: string, verseText: string) => {
        if (isBookmarked(verseKey)) removeBookmark(verseKey);
        else {
            const [surah, verseNum] = verseKey.split(':').map(Number);
            const surahName = surahMap.get(surah)?.name_simple || `Surah ${surah}`;
            addBookmark({ surah, verse: verseNum, surahName, verseText: verseText.substring(0, 150) });
        }
    };
    
    const handleTogglePageBookmark = () => {
        if (isPageBookmarked(currentPage)) {
            removePageBookmark(currentPage);
        } else {
            addPageBookmark(currentPage);
        }
    };
    
    const handleOpenTranslationModal = (verse: Verse) => {
        setSelectedVerseForModal(verse);
        setIsTranslationModalOpen(true);
    };

    const handleCloseTranslationModal = () => {
        setIsTranslationModalOpen(false);
        setSelectedVerseForModal(null);
    };
    
    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= 604) {
            setCurrentPage(newPage);
        }
    };

    const getFontClass = useCallback(() => {
        switch (quranFont) {
            case 'IndoPak': return 'font-indopak';
            case 'Amiri': return 'font-amiri';
            case 'Lateef': return 'font-lateef';
            case 'Scheherazade': return 'font-scheherazade';
            case 'Reem Kufi': return 'font-reem-kufi';
            case 'Tajawal': return 'font-tajawal';
            case 'Tajweed': return 'font-tajweed';
            default: return 'font-arabic';
        }
    }, [quranFont]);
    
    if (loading) {
        return <div className="space-y-2 sm:space-y-3">{Array.from({ length: 5 }).map((_, i) => <LoadingSkeleton key={i} />)}</div>;
    }
    
    if (error) {
        return <div className="text-center py-10 px-4"><p className="text-red-500 bg-red-100 dark:bg-red-900/50 p-4 rounded-lg">{error}</p></div>;
    }

    const surah = contentMode === 'surah' ? surahMap.get(contentId) : null;
    const showBismillah = surah?.bismillah_pre === true;
    const quranBaseFontSize = 1.75;
    
    const navButtonClass = `p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500`;
      
    const surahsOnPage = pageToSurahData.get(currentPage);
    const surahNamesOnPage = surahsOnPage?.map(s => (locale === 'ar' || locale === 'ur') ? s.name_arabic : s.name_simple).join(' / ');
    
    const PreviousPageButton = (
        <button 
            onClick={() => handlePageChange(currentPage - 1)} 
            disabled={currentPage <= 1} 
            className={navButtonClass}
            aria-label={t('previous_page_label', 'Previous Page')}
        >
           <ChevronRightIcon />
        </button>
    );

    const NextPageButton = (
        <button 
            onClick={() => handlePageChange(currentPage + 1)} 
            disabled={currentPage >= 604} 
            className={navButtonClass}
            aria-label={t('next_page_label', 'Next Page')}
        >
            <ChevronLeftIcon />
        </button>
    );
    
    return (
        <>
            {displayMode === 'image' && (
                 <div className="sticky top-[4.1rem] z-10 bg-slate-50/80 dark:bg-black/80 backdrop-blur-md py-2 mb-4 -mx-4 px-4 border-b border-slate-200 dark:border-slate-800">
                    <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
                        {NextPageButton}
                        <div className="text-center text-slate-800 dark:text-slate-200 select-none w-32 sm:w-48">
                            <p className="text-sm font-semibold truncate px-1">{surahNamesOnPage || ' '}</p>
                            <p className="text-xs opacity-80">{t('page_nav_label', 'Page')} {currentPage}</p>
                        </div>
                        {PreviousPageButton}
                        <button
                            onClick={handleTogglePageBookmark}
                            className={navButtonClass}
                            aria-label={isPageBookmarked(currentPage) ? t('remove_bookmark_label') : t('add_bookmark_label')}
                        >
                            <BookmarkIcon filled={isPageBookmarked(currentPage)} />
                        </button>
                    </div>
                </div>
            )}

            {displayMode === 'image' ? (
                <div className="relative">
                    <QuranImageViewer
                        currentPage={currentPage}
                        onPageChange={handlePageChange}
                    />
                </div>
            ) : (
                <div className="space-y-2 sm:space-y-3">
                    {showBismillah && (
                        <div 
                            className="text-center p-4 bg-white dark:bg-slate-800 rounded-lg shadow-sm"
                            dir="rtl"
                        >
                            <p 
                                className={getFontClass()}
                                style={{ 
                                    fontSize: `${quranBaseFontSize * (quranFontSize / 100)}rem`,
                                    lineHeight: 2.5 
                                }}
                            >
                                بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
                            </p>
                        </div>
                    )}
                    {verses.map((verse, index) => {
                        const currentPageNum = versePageMap ? versePageMap[verse.verse_key] : 0;
                        const prevPageNum = index > 0 && versePageMap ? versePageMap[verses[index - 1].verse_key] : 0;
                        const showPageSeparator = displayMode === 'text' && currentPageNum > prevPageNum;

                        return (
                            <React.Fragment key={verse.verse_key}>
                                {showPageSeparator && (
                                    <div className="text-center text-sm font-bold text-slate-500 dark:text-slate-400 py-4 my-2 border-y-2 border-dotted border-slate-300 dark:border-slate-700">
                                        {t('page_nav_label', 'Page')} {currentPageNum}
                                    </div>
                                )}
                                <VerseCard
                                    verse={verse}
                                    tajweedVerse={tajweedVerses[verse.verse_key]}
                                    translationText={translations[verse.verse_key]}
                                    transliterationText={verse.words ? verse.words.map(w => w.transliteration.text).filter(Boolean).join(' ') : ''}
                                    isBookmarked={isBookmarked(verse.verse_key)}
                                    onToggleBookmark={handleToggleBookmark}
                                    onOpenTranslationModal={handleOpenTranslationModal}
                                />
                            </React.Fragment>
                        );
                    })}
                </div>
            )}
            
            <TranslationModal
                isOpen={isTranslationModalOpen}
                onClose={handleCloseTranslationModal}
                verse={selectedVerseForModal}
                translationText={selectedVerseForModal ? translations[selectedVerseForModal.verse_key] : null}
            />
        </>
    );
};

export default ReadingView;
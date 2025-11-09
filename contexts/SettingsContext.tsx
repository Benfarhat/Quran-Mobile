import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { VerseLayout, Bookmark, TranslationInfo, TranslationDisplayMode, ReadingHistoryEntry, BookmarkSortOption, PageBookmark, DisplayMode, PageStyle, InterfaceStyle } from '../types';
import { useI18n } from './I18nContext';

export type QuranFont = 'Default' | 'Amiri' | 'Lateef' | 'Scheherazade' | 'Reem Kufi' | 'Tajawal' | 'IndoPak' | 'Tajweed';
export type Theme = 'light' | 'dark' | 'system';

interface Settings {
    quranFont: QuranFont;
    quranFontSize: number;
    translationFontSize: number;
    transliterationFontSize: number;
    theme: Theme;
    showTransliteration: boolean;
    verseLayout: VerseLayout;
    translationDisplayMode: TranslationDisplayMode;
    selectedTranslation: TranslationInfo | null;
    bookmarks: Bookmark[];
    pageBookmarks: PageBookmark[];
    readingHistory: ReadingHistoryEntry | null;
    bookmarkSortOrder: BookmarkSortOption;
    displayMode: DisplayMode;
    pageStyle: PageStyle;
    interfaceStyle: InterfaceStyle;
}

interface SettingsContextType extends Omit<Settings, 'bookmarks' | 'pageBookmarks'> {
    bookmarks: Bookmark[];
    pageBookmarks: PageBookmark[];
    setQuranFont: (font: QuranFont) => void;
    setQuranFontSize: (size: number) => void;
    setTranslationFontSize: (size: number) => void;
    setTransliterationFontSize: (size: number) => void;
    setTheme: (theme: Theme) => void;
    setShowTransliteration: (show: boolean) => void;
    setVerseLayout: (layout: VerseLayout) => void;
    setTranslationDisplayMode: (mode: TranslationDisplayMode) => void;
    setDisplayMode: (mode: DisplayMode) => void;
    setSelectedTranslation: (translation: TranslationInfo | null) => void;
    availableTranslations: TranslationInfo[];
    addBookmark: (bookmark: Omit<Bookmark, 'timestamp'>) => void;
    removeBookmark: (verseKey: string) => void;
    isBookmarked: (verseKey: string) => boolean;
    addPageBookmark: (page: number) => void;
    removePageBookmark: (page: number) => void;
    isPageBookmarked: (page: number) => boolean;
    updateReadingHistory: (entry: Omit<ReadingHistoryEntry, 'timestamp'>) => void;
    setBookmarkSortOrder: (order: BookmarkSortOption) => void;
    setPageStyle: (style: PageStyle) => void;
    setInterfaceStyle: (style: InterfaceStyle) => void;
    undo: () => void;
    redo: () => void;
    canUndo: boolean;
    canRedo: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const useHistory = <T,>(initialState: T) => {
    const [index, setIndex] = useState(0);
    const [history, setHistory] = useState([initialState]);

    const setState = (action: T | ((prevState: T) => T)) => {
        const newState = typeof action === 'function' ? (action as (prevState: T) => T)(history[index]) : action;
        if (JSON.stringify(newState) === JSON.stringify(history[index])) {
            return;
        }
        const newHistory = history.slice(0, index + 1);
        newHistory.push(newState);
        setHistory(newHistory);
        setIndex(newHistory.length - 1);
    };

    const undo = () => index > 0 && setIndex(index - 1);
    const redo = () => index < history.length - 1 && setIndex(index + 1);
    
    return [history[index], setState, undo, redo, index > 0, index < history.length - 1] as const;
};

const defaultSettings: Settings = {
    quranFont: 'Default',
    quranFontSize: 90,
    translationFontSize: 80,
    transliterationFontSize: 80,
    theme: 'light',
    translationDisplayMode: 'inline',
    showTransliteration: false,
    verseLayout: 'stacked',
    selectedTranslation: null,
    bookmarks: [],
    pageBookmarks: [],
    readingHistory: null,
    bookmarkSortOrder: 'timestamp_desc',
    displayMode: 'text',
    pageStyle: 'Hafs',
    interfaceStyle: 'squared',
};

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [availableTranslations, setAvailableTranslations] = useState<TranslationInfo[]>([]);
    const { locale } = useI18n();

    const loadInitialState = (): Settings => {
        try {
            const item = window.localStorage.getItem('quranReaderSettings');
            const bookmarksItem = window.localStorage.getItem('quranReaderBookmarks');
            const pageBookmarksItem = window.localStorage.getItem('quranReaderPageBookmarks');
            const historyItem = window.localStorage.getItem('quranReaderHistory');
            
            let settings: Settings = item ? { ...defaultSettings, ...JSON.parse(item) } : defaultSettings;
            settings.bookmarks = bookmarksItem ? JSON.parse(bookmarksItem) : [];
            settings.pageBookmarks = pageBookmarksItem ? JSON.parse(pageBookmarksItem) : [];
            settings.readingHistory = historyItem ? JSON.parse(historyItem) : null;

            // Migration from old `showTranslation` boolean to new `translationDisplayMode`
            if ('showTranslation' in (settings as any)) {
                if ((settings as any).showTranslation === false) {
                    settings.translationDisplayMode = 'off';
                } else {
                    settings.translationDisplayMode = 'inline';
                }
                delete (settings as any).showTranslation;
            }

            // Remove old tafsir setting if it exists
            if ('selectedTafsir' in (settings as any)) {
                delete (settings as any).selectedTafsir;
            }
            
            return settings;
        } catch (error) {
            console.error('Error reading settings from localStorage:', error);
            return defaultSettings;
        }
    };
    
    const [settings, setSettings, undo, redo, canUndo, canRedo] = useHistory<Settings>(loadInitialState());
    
    useEffect(() => {
        const root = document.documentElement;
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

        const systemThemeListener = (e: MediaQueryListEvent) => {
            if (settings.theme === 'system') {
                 if (e.matches) {
                    root.classList.add('dark');
                } else {
                    root.classList.remove('dark');
                }
            }
        };

        mediaQuery.removeEventListener('change', systemThemeListener);

        if (settings.theme === 'dark') {
            root.classList.add('dark');
        } else if (settings.theme === 'light') {
            root.classList.remove('dark');
        } else { // 'system'
            if (mediaQuery.matches) {
                root.classList.add('dark');
            } else {
                root.classList.remove('dark');
            }
            mediaQuery.addEventListener('change', systemThemeListener);
        }

        return () => {
            mediaQuery.removeEventListener('change', systemThemeListener);
        };
    }, [settings.theme]);

    useEffect(() => {
        document.body.classList.remove('ui-squared', 'ui-rounded');
        document.body.classList.add(`ui-${settings.interfaceStyle}`);
    }, [settings.interfaceStyle]);


    useEffect(() => {
        const fetchResources = async () => {
            try {
                const response = await fetch('/translations/translations.json');
                const data: Omit<TranslationInfo, 'file'>[] = await response.json();
                
                const translationsWithFile: TranslationInfo[] = data.map(t => ({
                    ...t,
                    file: `${t.language_name}/${t.id}.json`
                }));

                setAvailableTranslations(translationsWithFile);
                
                // Smart translation selection logic
                if (!settings.selectedTranslation) {
                    const translationForLocale = translationsWithFile.find(t => t.language_name === locale);
                    if (translationForLocale) {
                        setSettings(s => ({ ...s, selectedTranslation: translationForLocale }));
                    } else {
                         // Fallback to English if locale's translation is not found
                        const englishTranslation = translationsWithFile.find(t => t.language_name === 'en');
                        if (englishTranslation) {
                           setSettings(s => ({ ...s, selectedTranslation: englishTranslation }));
                        } else if (translationsWithFile.length > 0) {
                            // Or first available if no English
                           setSettings(s => ({ ...s, selectedTranslation: translationsWithFile[0] }));
                        } else {
                            // No translations available, turn off display
                           setSettings(s => ({ ...s, translationDisplayMode: 'off', selectedTranslation: null }));
                        }
                    }
                }

            } catch (error) {
                console.error("Failed to fetch available translations:", error);
                 setSettings(s => ({ ...s, translationDisplayMode: 'off', selectedTranslation: null }));
            }
        };
        fetchResources();
    }, [locale]); // Rerun only when locale changes

    useEffect(() => {
        try {
            const { bookmarks, pageBookmarks, readingHistory, ...otherSettings } = settings;
            window.localStorage.setItem('quranReaderSettings', JSON.stringify(otherSettings));
            window.localStorage.setItem('quranReaderBookmarks', JSON.stringify(bookmarks));
            window.localStorage.setItem('quranReaderPageBookmarks', JSON.stringify(pageBookmarks));
            if (readingHistory) {
                window.localStorage.setItem('quranReaderHistory', JSON.stringify(readingHistory));
            } else {
                window.localStorage.removeItem('quranReaderHistory');
            }
        } catch (error) {
            console.error('Error saving settings to localStorage:', error);
        }
    }, [settings]);

    const setQuranFont = (font: QuranFont) => setSettings(s => ({ ...s, quranFont: font }));
    const setQuranFontSize = (size: number) => setSettings(s => ({ ...s, quranFontSize: size }));
    const setTranslationFontSize = (size: number) => setSettings(s => ({ ...s, translationFontSize: size }));
    const setTransliterationFontSize = (size: number) => setSettings(s => ({ ...s, transliterationFontSize: size }));
    const setTheme = (theme: Theme) => setSettings(s => ({ ...s, theme }));
    const setShowTransliteration = (show: boolean) => setSettings(s => ({ ...s, showTransliteration: show }));
    const setVerseLayout = (layout: VerseLayout) => setSettings(s => ({ ...s, verseLayout: layout }));
    const setTranslationDisplayMode = (mode: TranslationDisplayMode) => setSettings(s => ({...s, translationDisplayMode: mode }));
    const setDisplayMode = (mode: DisplayMode) => setSettings(s => ({...s, displayMode: mode }));
    const setSelectedTranslation = (translation: TranslationInfo | null) => setSettings(s => ({ ...s, selectedTranslation: translation }));
    const setBookmarkSortOrder = (order: BookmarkSortOption) => setSettings(s => ({ ...s, bookmarkSortOrder: order }));
    const setPageStyle = (style: PageStyle) => setSettings(s => ({ ...s, pageStyle: style }));
    const setInterfaceStyle = (style: InterfaceStyle) => setSettings(s => ({ ...s, interfaceStyle: style }));
    
    const addBookmark = (bookmark: Omit<Bookmark, 'timestamp'>) => {
        setSettings(s => {
            const newBookmark: Bookmark = { ...bookmark, timestamp: Date.now() };
            if (s.bookmarks.some(b => b.surah === newBookmark.surah && b.verse === newBookmark.verse)) {
                return s;
            }
            return { ...s, bookmarks: [...s.bookmarks, newBookmark] };
        });
    };

    const removeBookmark = (verseKey: string) => {
        const [surah, verse] = verseKey.split(':').map(Number);
        setSettings(s => ({
            ...s,
            bookmarks: s.bookmarks.filter(b => b.surah !== surah || b.verse !== verse)
        }));
    };

    const isBookmarked = (verseKey: string): boolean => {
        if (!verseKey) return false;
        const [surah, verse] = verseKey.split(':').map(Number);
        return settings.bookmarks.some(b => b.surah === surah && b.verse === verse);
    };

    const addPageBookmark = (page: number) => {
        setSettings(s => {
            if (s.pageBookmarks.some(b => b.page === page)) return s;
            const newBookmark: PageBookmark = { page, timestamp: Date.now() };
            return { ...s, pageBookmarks: [...s.pageBookmarks, newBookmark] };
        });
    };

    const removePageBookmark = (page: number) => {
        setSettings(s => ({
            ...s,
            pageBookmarks: s.pageBookmarks.filter(b => b.page !== page)
        }));
    };

    const isPageBookmarked = (page: number): boolean => {
        return settings.pageBookmarks.some(b => b.page === page);
    };

    const updateReadingHistory = (entry: Omit<ReadingHistoryEntry, 'timestamp'>) => {
        setSettings(s => {
            const newEntry: ReadingHistoryEntry = { ...entry, timestamp: Date.now() };
            return { ...s, readingHistory: newEntry };
        });
    };

    const value: SettingsContextType = {
        ...settings,
        setQuranFont,
        setQuranFontSize,
        setTranslationFontSize,
        setTransliterationFontSize,
        setTheme,
        setShowTransliteration,
        setVerseLayout,
        setTranslationDisplayMode,
        setDisplayMode,
        setSelectedTranslation,
        availableTranslations,
        addBookmark,
        removeBookmark,
        isBookmarked,
        addPageBookmark,
        removePageBookmark,
        isPageBookmarked,
        updateReadingHistory,
        setBookmarkSortOrder,
        setPageStyle,
        setInterfaceStyle,
        undo,
        redo,
        canUndo,
        canRedo,
    };

    return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = (): SettingsContextType => {
    const context = useContext(SettingsContext);
    if (context === undefined) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
};
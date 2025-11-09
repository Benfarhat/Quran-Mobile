import React, { useState, useEffect, useMemo } from 'react';
import { Bookmark, ReadingHistoryEntry, BookmarkSortOption } from '../types';
import { useSettings } from '../contexts/SettingsContext';
import { useI18n, Locale } from '../contexts/I18nContext';
import TrashIcon from './icons/TrashIcon';

interface BookmarkListProps {
  onSelectBookmark: (bookmark: Bookmark | ReadingHistoryEntry) => void;
}

const BookmarkList: React.FC<BookmarkListProps> = ({ onSelectBookmark }) => {
    const { 
        bookmarks: contextBookmarks, 
        readingHistory,
        removeBookmark,
        bookmarkSortOrder,
        setBookmarkSortOrder
    } = useSettings();
    const { t, direction, locale } = useI18n();

    const sortedBookmarks = useMemo(() => {
        const bookmarksCopy = [...contextBookmarks];
        switch (bookmarkSortOrder) {
            case 'timestamp_asc':
                return bookmarksCopy.sort((a, b) => a.timestamp - b.timestamp);
            case 'position_asc':
                return bookmarksCopy.sort((a, b) => a.surah === b.surah ? a.verse - b.verse : a.surah - b.surah);
            case 'position_desc':
                return bookmarksCopy.sort((a, b) => a.surah === b.surah ? b.verse - a.verse : b.surah - a.surah);
            case 'timestamp_desc':
            default:
                return bookmarksCopy.sort((a, b) => b.timestamp - a.timestamp);
        }
    }, [contextBookmarks, bookmarkSortOrder]);
    
    const formatDate = (timestamp: number, locale: Locale) => {
        return new Intl.DateTimeFormat(locale, {
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(new Date(timestamp));
    };

    if (contextBookmarks.length === 0 && !readingHistory) {
        return (
            <div className="text-center py-10 px-4">
                <p className="text-slate-500 bg-slate-100 dark:bg-slate-800 p-4 rounded-lg">
                    {t('no_bookmarks_message', 'You have no saved bookmarks.')}
                </p>
            </div>
        );
    }

    const itemButtonClasses = `w-full text-left bg-white dark:bg-slate-800 p-4 hover:bg-emerald-50 dark:hover:bg-slate-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 rounded-lg shadow-md hover:shadow-lg`;
    const selectClasses = `p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 rounded-md text-sm`;


    const renderItem = (item: Bookmark | ReadingHistoryEntry, isHistory = false) => (
        <div className="relative">
            <button
                key={`${item.surah}:${item.verse}:${item.timestamp}`}
                onClick={() => onSelectBookmark(item)}
                className={`${itemButtonClasses} ${direction === 'ltr' ? 'pr-12' : 'pl-12'}`}
            >
                <div className="flex flex-col">
                    <div className="flex justify-between items-start mb-2 gap-4">
                        <div className={direction === 'rtl' ? 'text-right' : 'text-left'}>
                            <p className={`font-bold text-slate-800 dark:text-slate-100`}>
                                {item.surahName}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {formatDate(item.timestamp, locale)}
                            </p>
                        </div>
                        <p className="text-sm font-semibold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-1 rounded-md flex-shrink-0">
                            {t('verse_label', 'Verse')} {item.verse}
                        </p>
                    </div>
                    <p className={`font-arabic text-lg text-right text-slate-600 dark:text-slate-400 truncate`}>
                        {item.verseText}...
                    </p>
                </div>
            </button>
            {!isHistory && (
                 <button
                    onClick={(e) => {
                        e.stopPropagation();
                        const verseKey = `${item.surah}:${item.verse}`;
                        removeBookmark(verseKey);
                    }}
                    aria-label={t('delete_bookmark_label', 'Delete Bookmark')}
                    className={`absolute top-1/2 -translate-y-1/2 ${direction === 'ltr' ? 'right-3' : 'left-3'} p-2 text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 focus:outline-none focus:ring-2 focus:ring-red-500 rounded-full`}
                >
                    <TrashIcon />
                </button>
            )}
        </div>
    );
    
    return (
        <div className="space-y-8">
            {/* Last Read Section */}
            <div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4 pb-2 border-b border-slate-200 dark:border-slate-700">
                    {t('history_section_title', 'Last Read')}
                </h2>
                {readingHistory ? (
                    renderItem(readingHistory, true)
                ) : (
                    <p className="text-slate-500 text-center py-4 bg-slate-100 dark:bg-slate-800 rounded-lg">{t('no_history_message', 'No reading history yet.')}</p>
                )}
            </div>
            
            {/* Bookmarks Section */}
            {contextBookmarks.length > 0 && (
                <div>
                    <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-200 dark:border-slate-700">
                        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                            {t('bookmarks_section_title', 'Bookmarks')}
                        </h2>
                        <div>
                            <label htmlFor="sort-bookmarks" className="sr-only">{t('sort_bookmarks_label', 'Sort by')}</label>
                            <select
                                id="sort-bookmarks"
                                value={bookmarkSortOrder}
                                onChange={(e) => setBookmarkSortOrder(e.target.value as BookmarkSortOption)}
                                className={selectClasses}
                            >
                                <option value="timestamp_desc">{t('sort_by_date_desc', 'Date (Newest first)')}</option>
                                <option value="timestamp_asc">{t('sort_by_date_asc', 'Date (Oldest first)')}</option>
                                <option value="position_asc">{t('sort_by_position_asc', 'Quran Order (Asc)')}</option>
                                <option value="position_desc">{t('sort_by_position_desc', 'Quran Order (Desc)')}</option>
                            </select>
                        </div>
                    </div>
                    <div className="space-y-3 sm:space-y-4">
                        {sortedBookmarks.map(bookmark => renderItem(bookmark, false))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default BookmarkList;
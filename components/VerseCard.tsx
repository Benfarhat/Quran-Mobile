import React from 'react';
import { Verse, TajweedVerse } from '../types';
import { useSettings } from '../contexts/SettingsContext';
import { useI18n } from '../contexts/I18nContext';
import BookmarkIcon from './icons/BookmarkIcon';
import TranslationIcon from './icons/TranslationIcon';

interface VerseCardProps {
  verse: Verse;
  tajweedVerse?: TajweedVerse;
  translationText?: string | null;
  transliterationText?: string;
  isBookmarked: boolean;
  onToggleBookmark: (verseKey: string, verseText: string) => void;
  onOpenTranslationModal: (verse: Verse) => void;
}

const VerseCard: React.FC<VerseCardProps> = ({
  verse,
  tajweedVerse,
  translationText,
  transliterationText,
  isBookmarked,
  onToggleBookmark,
  onOpenTranslationModal,
}) => {
  const {
    quranFont,
    quranFontSize,
    translationFontSize,
    transliterationFontSize,
    showTransliteration,
    translationDisplayMode,
    verseLayout, // Récupération du layout
  } = useSettings();
  const { t, direction } = useI18n();

  const getFontClass = () => {
    switch (quranFont) {
        case 'IndoPak': return 'font-indopak';
        case 'Tajweed': return 'font-tajweed';
        case 'Amiri': return 'font-amiri';
        case 'Lateef': return 'font-lateef';
        case 'Scheherazade': return 'font-scheherazade';
        case 'Reem Kufi': return 'font-reem-kufi';
        case 'Tajawal': return 'font-tajawal';
        default: return 'font-arabic';
    }
  };

  const arabicText = quranFont === 'IndoPak' && verse.text_indopak ? verse.text_indopak : verse.text_uthmani;
  const quranBaseFontSize = 1.75;
  const translationBaseFontSize = 1;
  const transliterationBaseFontSize = 0.9;
  
  const actionButtonClasses = 'p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-full transition-colors';

  const containerClasses = verseLayout === 'side-by-side' ? 'flex flex-row-reverse gap-6' : '';
  const arabicContainerClasses = verseLayout === 'side-by-side' ? 'w-1/2' : 'mb-4';
  const translationContainerClasses = verseLayout === 'side-by-side' ? 'w-1/2 border-none pt-0 mt-0' : 'border-t border-slate-100 dark:border-slate-700/50 pt-4 mt-4';

  const quranContent = (
    <div dir="rtl" lang="ar" className={arabicContainerClasses}>
      {quranFont === 'Tajweed' && tajweedVerse ? (
        <p
          className="text-right leading-loose font-tajweed"
          style={{ fontSize: `${quranBaseFontSize * (quranFontSize / 100)}rem`, lineHeight: 2.5 }}
          dangerouslySetInnerHTML={{ __html: tajweedVerse.text }}
        />
      ) : (
        <p
          className={`text-right leading-loose ${getFontClass()}`}
          style={{ fontSize: `${quranBaseFontSize * (quranFontSize / 100)}rem`, lineHeight: 2.5 }}
        >
          {arabicText}
        </p>
      )}
    </div>
  );

  const otherContent = (
    (showTransliteration || translationDisplayMode === 'inline') && (
      <div className={`${translationContainerClasses} space-y-4`}>
        {showTransliteration && transliterationText && (
            <div dir={direction}>
                <p 
                    className="text-slate-500 dark:text-slate-400 italic leading-relaxed"
                    style={{ fontSize: `${transliterationBaseFontSize * (transliterationFontSize / 100)}rem` }}
                >
                    {transliterationText}
                </p>
            </div>
        )}

        {translationDisplayMode === 'inline' && (
            <div dir={direction}>
            <p 
                className="text-slate-700 dark:text-slate-300 leading-relaxed"
                style={{ fontSize: `${translationBaseFontSize * (translationFontSize / 100)}rem` }}
            >
                {translationText || t('translation_not_available', 'Translation not available.')}
            </p>
            </div>
        )}
      </div>
    )
  );

  return (
    <div id={`verse-${verse.verse_key}`} className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-lg shadow-sm transition-shadow duration-300 hover:shadow-md">
      <div className="flex justify-between items-center mb-4">
        <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm select-none">{verse.verse_key}</span>
        <div className="flex items-center space-x-1">
          {translationDisplayMode === 'popup' && (
             <button
                onClick={() => onOpenTranslationModal(verse)}
                className={actionButtonClasses}
                aria-label={t('show_translation_label', 'Show Translation')}
             >
                <TranslationIcon />
             </button>
          )}
          <button
            onClick={() => onToggleBookmark(verse.verse_key, verse.text_uthmani)}
            className={actionButtonClasses}
            aria-pressed={isBookmarked}
            aria-label={isBookmarked ? t('remove_bookmark_label', 'Remove Bookmark') : t('add_bookmark_label', 'Add Bookmark')}
          >
            <BookmarkIcon filled={isBookmarked} />
          </button>
        </div>
      </div>

      <div className={containerClasses}>
        {quranContent}
        {otherContent}
      </div>
    </div>
  );
};

export default VerseCard;
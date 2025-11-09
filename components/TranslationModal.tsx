import React, { useEffect, useRef } from 'react';
import { Verse } from '../types';
import { useSettings } from '../contexts/SettingsContext';
import { useI18n } from '../contexts/I18nContext';

interface TranslationModalProps {
  isOpen: boolean;
  onClose: () => void;
  verse: Verse | null;
  translationText: string | null;
}

const TranslationModal: React.FC<TranslationModalProps> = ({ isOpen, onClose, verse, translationText }) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const { 
      quranFont,
      quranFontSize,
      translationFontSize
    } = useSettings();
  const { t, direction } = useI18n();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      modalRef.current?.focus();
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !verse) return null;
  
  const getFontClass = () => {
    switch (quranFont) {
        case 'IndoPak': return 'font-indopak';
        case 'Amiri': return 'font-amiri';
        case 'Lateef': return 'font-lateef';
        case 'Scheherazade': return 'font-scheherazade';
        case 'Reem Kufi': return 'font-reem-kufi';
        case 'Tajawal': return 'font-tajawal';
        default: return 'font-arabic';
    }
  };
  
  const quranBaseFontSize = 1.5;
  const translationBaseFontSize = 1;

  const modalClasses = `relative bg-white dark:bg-slate-800 p-6 sm:p-8 w-11/12 max-w-2xl flex flex-col rounded-xl shadow-2xl`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        ref={modalRef}
        className={modalClasses}
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
        style={{ maxHeight: '90vh' }}
      >
        <div className="flex-shrink-0 flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">{t('translation_title', 'Translation')} ({verse.verse_key})</h2>
          <button
            onClick={onClose}
            className="p-2 -mr-2 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-full"
            aria-label={t('close_translation_label', 'Close Translation')}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-grow overflow-y-auto mt-4 pr-2 -mr-2 space-y-4">
            <div dir="rtl" lang="ar" className="bg-slate-100 dark:bg-slate-900/50 p-4 rounded-lg">
                <p 
                    className={`text-right leading-relaxed ${getFontClass()}`}
                    style={{ fontSize: `${quranBaseFontSize * (quranFontSize / 100)}rem` }}
                >
                    {verse.text_uthmani}
                </p>
            </div>

            <div 
              className="text-slate-700 dark:text-slate-300 leading-relaxed" 
              style={{ fontSize: `${translationBaseFontSize * (translationFontSize / 100)}rem` }}
              dir={direction}
            >
              {translationText || 'Translation not available.'}
            </div>
        </div>
      </div>
    </div>
  );
};

export default TranslationModal;

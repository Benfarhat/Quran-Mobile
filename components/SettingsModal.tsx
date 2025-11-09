import React, { useEffect, useRef, useState } from 'react';
import FontSelector from './FontSelector';
import ThemeSelector from './StyleSelector';
import LanguageSelector from './LanguageSelector';
import DisplaySettings from './DisplaySettings';
import LayoutSelector from './LayoutSelector';
import FontSizeSlider from './FontSizeSlider';
import { useSettings } from '../contexts/SettingsContext';
import { useI18n } from '../contexts/I18nContext';
import UndoIcon from './icons/UndoIcon';
import RedoIcon from './icons/RedoIcon';
import PageStyleSelector from './PageStyleSelector';
import InterfaceStyleSelector from './InterfaceStyleSelector';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type SettingsTab = 'general' | 'reading' | 'typography' | 'mushaf';

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');

  const { 
    undo, 
    redo, 
    canUndo, 
    canRedo,
    quranFontSize,
    setQuranFontSize,
    translationFontSize,
    setTranslationFontSize,
    transliterationFontSize,
    setTransliterationFontSize
  } = useSettings();
  const { t } = useI18n();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
      if (event.ctrlKey && event.key === 'z') {
        event.preventDefault();
        if (canUndo) undo();
      }
      if (event.ctrlKey && event.key === 'y') {
        event.preventDefault();
        if (canRedo) redo();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      modalRef.current?.focus();
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, undo, redo, canUndo, canRedo]);

  if (!isOpen) {
    return null;
  }
  
  const modalClasses = `relative bg-white dark:bg-slate-800 p-6 sm:p-8 w-11/12 max-w-lg flex flex-col rounded-xl shadow-2xl`;
  const closeButtonClasses = `p-2 -mr-2 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-full`;
  const historyButtonClasses = `p-2 text-slate-500 dark:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-full`;
  
  const getTabClass = (tabName: SettingsTab) => {
    return `px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${activeTab === tabName ? 'bg-emerald-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2.5px]"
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
        <div className="flex-shrink-0">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{t('settings_title')}</h2>
            <div className="flex items-center space-x-2">
              <button onClick={undo} disabled={!canUndo} className={historyButtonClasses} aria-label={t('undo_action')}><UndoIcon /></button>
              <button onClick={redo} disabled={!canRedo} className={historyButtonClasses} aria-label={t('redo_action')}><RedoIcon /></button>
              <button
                onClick={onClose}
                className={closeButtonClasses}
                aria-label={t('close_settings_label')}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
          
          <div className="border-b border-slate-200 dark:border-slate-700 mb-6">
            <nav className="-mb-px flex space-x-2 sm:space-x-4 overflow-x-auto pb-1" aria-label="Tabs">
              <button onClick={() => setActiveTab('general')} className={getTabClass('general')}>{t('tab_general', 'General')}</button>
              <button onClick={() => setActiveTab('reading')} className={getTabClass('reading')}>{t('tab_reading', 'Reading')}</button>
              <button onClick={() => setActiveTab('typography')} className={getTabClass('typography')}>{t('tab_typography', 'Typography')}</button>
              <button onClick={() => setActiveTab('mushaf')} className={getTabClass('mushaf')}>{t('tab_mushaf', 'Mushaf')}</button>
            </nav>
          </div>
        </div>
        
        <div className="flex-grow overflow-y-auto overflow-x-hidden pr-2 -mr-2 space-y-6">

          {activeTab === 'general' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-3">{t('language_label', 'Language')}</h3>
                <LanguageSelector />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-3">{t('theme_label', 'Theme')}</h3>
                <ThemeSelector />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-3">{t('interface_style_label', 'Interface Style')}</h3>
                <InterfaceStyleSelector />
              </div>
            </div>
          )}

          {activeTab === 'reading' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-3">{t('display_settings_label', 'Display Settings')}</h3>
                <DisplaySettings />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-3">{t('verse_layout_label', 'Verse Layout')}</h3>
                <LayoutSelector />
              </div>
            </div>
          )}
          
          {activeTab === 'typography' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-3">{t('quran_font_label', 'Arabic Font')}</h3>
                <FontSelector />
              </div>
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300">{t('font_sizes_label', 'Font Size')}</h3>
                <FontSizeSlider label={t('quran_font_size_label', 'Quran Text')} value={quranFontSize} onChange={setQuranFontSize} />
                <FontSizeSlider label={t('translation_font_size_label', 'Translation')} value={translationFontSize} onChange={setTranslationFontSize} />
                <FontSizeSlider label={t('transliteration_font_size_label', 'Transliteration')} value={transliterationFontSize} onChange={setTransliterationFontSize} />
              </div>
            </div>
          )}

          {activeTab === 'mushaf' && (
             <div>
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-3">{t('page_style_label', 'Mushaf Page Style')}</h3>
                <PageStyleSelector />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
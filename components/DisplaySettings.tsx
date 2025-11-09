import React, { useMemo } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import type { TranslationInfo } from '../types';
import { useI18n } from '../contexts/I18nContext';
import ToggleSwitch from './ToggleSwitch';
import TranslationDisplaySelector from './TranslationDisplaySelector';

const languageNames: Record<string, string> = {
    en: 'English',
    fr: 'Français',
    es: 'Español',
    de: 'Deutsch',
    it: 'Italiano',
    pt: 'Português',
    ru: 'Русский',
    zh: '中文',
    ur: 'اردو',
    ar: 'العربية',
};

const DisplaySettings: React.FC = () => {
  const {
    showTransliteration,
    setShowTransliteration,
    availableTranslations,
    selectedTranslation,
    setSelectedTranslation,
    translationDisplayMode,
  } = useSettings();
  const { t } = useI18n();

  const handleTranslationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = parseInt(e.target.value, 10);
    const translation = availableTranslations.find(t => t.id === selectedId);
    if (translation) {
      setSelectedTranslation(translation);
    }
  };

  const groupedTranslations = useMemo(() => {
    return availableTranslations.reduce((acc, translation) => {
      const langCode = translation.file.split('/')[0];
      const langName = languageNames[langCode] || langCode;
      if (!acc[langName]) {
        acc[langName] = [];
      }
      acc[langName].push(translation);
      return acc;
    }, {} as Record<string, TranslationInfo[]>);
  }, [availableTranslations]);

  const containerClasses = `space-y-4 bg-slate-100 dark:bg-slate-900/50 p-4 rounded-lg`;
  const selectClasses = `w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-md`;

  return (
    <div className={containerClasses}>
      <div>
        <label className="text-slate-700 dark:text-slate-300 font-medium mb-2 block">
            {t('translation_display_mode_label', 'Translation Display')}
        </label>
        <TranslationDisplaySelector />
      </div>

      <div className="pl-4">
        <label htmlFor="translation-select" className="sr-only">
          {t('translation_author_label', 'Translation Author')}
        </label>
        <select
          id="translation-select"
          value={selectedTranslation?.id || ''}
          onChange={handleTranslationChange}
          disabled={translationDisplayMode === 'off' || availableTranslations.length === 0}
          className={selectClasses}
        >
          {availableTranslations.length > 0 ? (
             Object.entries(groupedTranslations).map(([languageName, translations]: [string, TranslationInfo[]]) => (
              <optgroup key={languageName} label={languageName}>
                {translations.map((translation) => (
                  <option key={translation.id} value={translation.id}>
                    {translation.name}
                  </option>
                ))}
              </optgroup>
            ))
          ) : (
            <option disabled>{t('no_translations_available', 'No translations available')}</option>
          )}
        </select>
      </div>

      <ToggleSwitch
        label={t('show_transliteration_label', 'Show Transliteration')}
        enabled={showTransliteration}
        onChange={setShowTransliteration}
      />
    </div>
  );
};

export default DisplaySettings;
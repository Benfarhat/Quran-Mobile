
import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback } from 'react';

export type Locale = 'en' | 'fr' | 'de' | 'es' | 'it' | 'pt' | 'ru' | 'ar' | 'zh' | 'ur';

interface I18nContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, defaultVal?: string) => string;
  direction: 'ltr' | 'rtl';
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

type Translations = { [key: string]: string };

export const I18nProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const supportedLocales: Locale[] = ['en', 'fr', 'de', 'ar', 'zh', 'es', 'it', 'ur', 'pt', 'ru'];

  // Try to get the initial language from the browser
  const getInitialLocale = (): Locale => {
    const browserLang = navigator.language.split('-')[0] as Locale;
    if (supportedLocales.includes(browserLang)) {
        return browserLang;
    }
    return 'ar';
  };
  
  const [locale, setLocale] = useState<Locale>(getInitialLocale());
  const [translations, setTranslations] = useState<Translations>({});
  const [isLoading, setIsLoading] = useState(true);
  const direction = (locale === 'ar' || locale === 'ur') ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = direction;
  }, [locale, direction]);

  useEffect(() => {
    const fetchTranslations = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/locales/${locale}.json`);
        if (!response.ok) {
          throw new Error(`Could not load translations for ${locale}`);
        }
        const data: Translations = await response.json();
        setTranslations(data);
        document.title = data['quran_reader_title'] || 'Quran Reader';
      } catch (error) {
        console.error("Failed to fetch translations:", error);
        // Attempt to fallback to English if the desired locale fails
        if (locale !== 'en') {
          try {
            const fallbackResponse = await fetch(`/locales/en.json`);
            const fallbackData: Translations = await fallbackResponse.json();
            setTranslations(fallbackData);
            document.title = fallbackData['quran_reader_title'] || 'Quran Reader';
          } catch (fallbackError) {
            console.error("Failed to fetch fallback English translations:", fallbackError);
            setTranslations({}); // No translations available
            document.title = 'Quran Reader';
          }
        } else {
            setTranslations({});
            document.title = 'Quran Reader';
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchTranslations();
  }, [locale]);

  const t = useCallback((key: string, defaultVal?: string): string => {
    return translations[key] || defaultVal || key;
  }, [translations]);

  // Don't render children until the initial translations are loaded
  if (isLoading && Object.keys(translations).length === 0) {
    return null; // Or a global loading indicator
  }

  return (
    <I18nContext.Provider value={{ locale, setLocale, t, direction }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = (): I18nContextType => {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};
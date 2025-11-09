import { useState, useEffect } from 'react';
import { Surah } from '../types';
import { fetchAllSurahs } from '../services/quranApi';
import { useI18n } from '../contexts/I18nContext';

export const useSurahs = () => {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [surahMap, setSurahMap] = useState<Map<number, Surah>>(new Map());
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { locale, t } = useI18n();

  useEffect(() => {
    const loadSurahs = async () => {
      try {
        setLoading(true);
        setError(null);
        const fetchedSurahs = await fetchAllSurahs(locale);
        setSurahs(fetchedSurahs);
        const map = new Map<number, Surah>();
        fetchedSurahs.forEach(s => map.set(s.id, s));
        setSurahMap(map);
      } catch (err) {
        console.error("Detailed surah loading error:", err);
        setError(t('surah_list_error', 'Failed to load chapters.'));
      } finally {
        setLoading(false);
      }
    };
    loadSurahs();
  }, [locale, t]);

  return { surahs, surahMap, loading, error };
};
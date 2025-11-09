import { Surah, Verse, TajweedVerse, HizbData, SurahInfo, VersePageMap, TranslationInfo, JuzData } from '../types';

// --- Data Fetching Helpers ---

async function fetchData<T>(path: string): Promise<T> {
  try {
    const response = await fetch(path);
    if (!response.ok) {
      throw new Error(`Failed to fetch data from ${path}: ${response.statusText}`);
    }
    return response.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
}

// Merges different verse data sources (metadata, uthmani text, indopak text) into one array
async function mergeVerseData(baseVerses: Verse[]): Promise<Verse[]> {
    if (baseVerses.length === 0) return [];

    const surahNumbers = [...new Set(baseVerses.map(v => v.verse_key.split(':')[0]))];
    
    const uthmaniPromises = surahNumbers.map(num => fetchData<any>(`/data/quran/text_uthmani/${num}.json`));
    const indopakPromises = surahNumbers.map(num => fetchData<any>(`/data/quran/text_indopak/${num}.json`));

    const [uthmaniResults, indopakResults] = await Promise.all([
        Promise.all(uthmaniPromises),
        Promise.all(indopakPromises),
    ]);

    const uthmaniMap = new Map<string, string>();
    uthmaniResults.flatMap(r => r.verses).forEach(v => uthmaniMap.set(v.verse_key, v.text_uthmani));

    const indopakMap = new Map<string, string>();
    indopakResults.flatMap(r => r.verses).forEach(v => indopakMap.set(v.verse_key, v.text_indopak));

    return baseVerses.map(verse => ({
        ...verse,
        text_uthmani: uthmaniMap.get(verse.verse_key) || '',
        text_indopak: indopakMap.get(verse.verse_key) || '',
    }));
}

// --- Public API Functions ---

export const fetchAllSurahs = async (language: string = 'en'): Promise<Surah[]> => {
  const data = await fetchData<any>('/data/quran/chapters.json');
  // In a real app, you might want to fetch a language-specific surah name file
  return data.chapters;
};

export const fetchJuzData = async (): Promise<JuzData[]> => {
    return fetchData<JuzData[]>('/data/juz_data.json');
};

export const fetchHizbData = async (): Promise<HizbData[]> => {
    return fetchData<HizbData[]>('/data/hizb_data.json');
};

export const fetchSurahInfo = async (): Promise<SurahInfo> => {
    return fetchData<SurahInfo>('/data/surah_info.json');
};

export const fetchVersePageMap = async (): Promise<VersePageMap> => {
    return fetchData<VersePageMap>('/data/verse_page_map.json');
};

export const fetchVersesForSurah = async (surahId: number): Promise<Verse[]> => {
    const data = await fetchData<any>(`/data/quran/by_chapter/${surahId}.json`);
    return mergeVerseData(data.verses);
};

export const fetchVersesByJuz = async (juzNumber: number): Promise<Verse[]> => {
    const data = await fetchData<any>(`/data/quran/by_juz/${juzNumber}.json`);
    return mergeVerseData(data.verses);
};

export const fetchVersesByHizb = async (hizbNumber: number): Promise<Verse[]> => {
    const data = await fetchData<any>(`/data/quran/by_hizb/${hizbNumber}.json`);
    return mergeVerseData(data.verses);
};

export const fetchVersesByPage = async (pageNumber: number): Promise<Verse[]> => {
    const data = await fetchData<any>(`/data/quran/by_page/${pageNumber}.json`);
    return mergeVerseData(data.verses);
};

export const fetchTajweedForSurah = async (surahId: number): Promise<TajweedVerse[]> => {
  const data = await fetchData<any>(`/data/quran/tajweed/${surahId}.json`);
  return data.verses;
};

export const fetchLocalTranslation = async (filePath: string): Promise<Record<string, string>> => {
  const data = await fetchData<any>(`/translations/${filePath}`);
  const translationMap = data.translations.reduce((acc: Record<string, string>, item: { verse_key: string; text: string }) => {
    acc[item.verse_key] = item.text;
    return acc;
  }, {});
  return translationMap;
};

export const fetchAvailableTranslations = async (): Promise<TranslationInfo[]> => {
    const data = await fetchData<Omit<TranslationInfo, 'file'>[]>('/translations/translations.json');
    return data.map(t => ({...t, file: `${t.language_name}/${t.id}.json` }));
};
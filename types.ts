export type DisplayMode = 'text' | 'image';

export interface Surah {
  id: number;
  revelation_place: string;
  revelation_order: number;
  bismillah_pre: boolean;
  name_simple: string;
  name_complex: string;
  name_arabic: string;
  verses_count: number;
  pages: [number, number];
  translated_name: {
    language_name: string;
    name: string;
  };
}

export interface Word {
    id: number;
    position: number;
    audio_url: string | null;
    char_type_name: string;
    code_v1: string;
    page_number: number;
    line_number: number;
    text: string;
    translation: {
        text: string;
        language_name: string;
    };
    transliteration: {
        text: string;
        language_name: string;
    }
}

export interface Verse {
  id: number;
  verse_key: string;
  text_uthmani: string;
  text_indopak?: string;
  words: Word[];
}

export interface TajweedVerse {
    verse_key: string;
    text: string; // This will be HTML with Tajweed markings
}

export interface Juz {
    id: number;
    juz_number: number;
    verse_mapping: Record<string, string>;
    verses_count: number;
    first_verse_id: number;
    last_verse_id: number;
}

export interface Hizb {
    id: number;
    hizb_number: number;
}

export interface TranslationInfo {
    id: number;
    name: string;
    author_name: string;
    language_name: string;
    file: string;
}

export type Orientation = 'portrait' | 'landscape';
export type VerseLayout = 'stacked' | 'side-by-side';
export type ReadingMode = 'surah' | 'juz' | 'hizb' | 'page';
export type NavigationMode = 'surah' | 'juz' | 'hizb' | 'page' | 'bookmark';
export type TranslationDisplayMode = 'inline' | 'popup' | 'off';
export type PageStyle = 'Hafs' | 'Warsh' | 'Tajweed';
export type InterfaceStyle = 'squared' | 'rounded';

export interface Bookmark {
    surah: number;
    verse: number;
    surahName: string;
    verseText: string;
    timestamp: number;
}

export interface PageBookmark {
    page: number;
    timestamp: number;
}

export type ReadingHistoryEntry = Bookmark;

export type BookmarkSortOption = 'timestamp_desc' | 'timestamp_asc' | 'position_asc' | 'position_desc';

export interface HizbData {
  hizb_number: number;
  start_verse_key: string;
  end_verse_key: string;
  start_page: number;
  end_page: number;
}

export interface SurahInfo {
  [key: number]: {
    name_simple: string;
    name_arabic: string;
  };
}

export type VersePageMap = Record<string, number>;

export interface SearchResult {
  verse_key: string;
  translations: {
    resource_id: number;
    text: string; // This can contain HTML for highlighting
  }[];
}

export interface SearchResponse {
    query: string;
    total_results: number;
    current_page: number;
    total_pages: number;
    results: SearchResult[];
}
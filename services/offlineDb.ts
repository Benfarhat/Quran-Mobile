import { openDB, IDBPDatabase } from 'idb';
import { Verse, TajweedVerse } from '../types';

const DB_NAME = 'quran-data-db-v17'; // Changed name again to be absolutely sure
const DB_VERSION = 1; 

// Store names
const PAGES_STORE = 'pages';
const VERSES_STORE = 'verses';
const TAJWEED_STORE = 'tajweed';
const TRANSLATIONS_STORE = 'translations';

let dbPromise: Promise<IDBPDatabase> | null = null;

const initDB = (): Promise<IDBPDatabase> => {
    if (dbPromise) {
        return dbPromise;
    }
    dbPromise = openDB(DB_NAME, DB_VERSION, {
        upgrade(db) {
            if (!db.objectStoreNames.contains(PAGES_STORE)) {
                db.createObjectStore(PAGES_STORE);
            }
            if (!db.objectStoreNames.contains(VERSES_STORE)) {
                db.createObjectStore(VERSES_STORE);
            }
            if (!db.objectStoreNames.contains(TAJWEED_STORE)) {
                db.createObjectStore(TAJWEED_STORE);
            }
            if (!db.objectStoreNames.contains(TRANSLATIONS_STORE)) {
                db.createObjectStore(TRANSLATIONS_STORE);
            }
        },
    });
    return dbPromise;
};

// --- Pages (Images) ---
export const savePage = async (pageNumber: number, blob: Blob): Promise<void> => {
    const db = await initDB();
    await db.put(PAGES_STORE, blob, pageNumber);
};

export const getPage = async (pageNumber: number): Promise<Blob | undefined> => {
    const db = await initDB();
    return await db.get(PAGES_STORE, pageNumber);
};

export const countPages = async (): Promise<number> => {
    const db = await initDB();
    return await db.count(PAGES_STORE);
};

export const clearAllPages = async (): Promise<void> => {
    const db = await initDB();
    await db.clear(PAGES_STORE);
};


// --- Text Data ---
export const saveVerses = async (key: string, verses: Verse[]): Promise<void> => {
    const db = await initDB();
    await db.put(VERSES_STORE, verses, key);
};

export const getVerses = async (key: string): Promise<Verse[] | undefined> => {
    const db = await initDB();
    return await db.get(VERSES_STORE, key);
};

export const saveTajweedForSurah = async (surahId: number, tajweedVerses: TajweedVerse[]): Promise<void> => {
    const db = await initDB();
    await db.put(TAJWEED_STORE, tajweedVerses, surahId);
};

export const getTajweedForSurah = async (surahId: number): Promise<TajweedVerse[] | undefined> => {
    const db = await initDB();
    return await db.get(TAJWEED_STORE, surahId);
};

export const saveTranslation = async (filePath: string, translationMap: Record<string, string>): Promise<void> => {
    const db = await initDB();
    await db.put(TRANSLATIONS_STORE, translationMap, filePath);
};

export const getTranslation = async (filePath: string): Promise<Record<string, string> | undefined> => {
    const db = await initDB();
    return await db.get(TRANSLATIONS_STORE, filePath);
};

export const countTextItems = async (): Promise<{verses: number, tajweed: number, translations: number}> => {
    const db = await initDB();
    const verses = await db.count(VERSES_STORE);
    const tajweed = await db.count(TAJWEED_STORE);
    const translations = await db.count(TRANSLATIONS_STORE);
    return { verses, tajweed, translations };
};

export const clearAllTextData = async (): Promise<void> => {
    const db = await initDB();
    await Promise.all([
        db.clear(VERSES_STORE),
        db.clear(TAJWEED_STORE),
        db.clear(TRANSLATIONS_STORE),
    ]);
};

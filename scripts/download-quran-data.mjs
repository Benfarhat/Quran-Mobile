import fs from 'fs/promises';
import path from 'path';

const API_BASE = 'https://api.quran.com/api/v4';
const OUTPUT_DIR = path.resolve('public/data');

async function ensureDir(dirPath) {
  try {
    await fs.access(dirPath);
  } catch (e) {
    await fs.mkdir(dirPath, { recursive: true });
  }
}

async function fetchAndSave(url, filePath) {
    try {
        console.log(`   Fetching ${url}`);
        const response = await fetch(url);
        if (!response.ok) {
            console.error(`  -> Failed to fetch ${url}. Status: ${response.status}`);
            return null;
        }
        const data = await response.json();
        await fs.writeFile(filePath, JSON.stringify(data, null, 2));
        console.log(`  -> Saved to ${path.relative(process.cwd(), filePath)}`);
        return data;
    } catch (error) {
        console.error(`  -> Error processing ${url}:`, error);
        return null;
    }
}

async function fetchAllPaginated(baseUrl) {
    let allItems = [];
    let page = 1;
    let hasMorePages = true;
    
    const url = new URL(baseUrl);

    while (hasMorePages) {
        url.searchParams.set('page', page.toString());
        url.searchParams.set('per_page', '50');
        
        try {
            const response = await fetch(url.toString());
            if (!response.ok) {
                throw new Error(`API call failed for page ${page}: ${response.status}`);
            }
            const data = await response.json();
            const items = data.verses || data.results || [];
            if(items.length > 0) {
                allItems.push(...items);
            }
            
            if (data.pagination && data.pagination.next_page) {
                page = data.pagination.next_page;
            } else {
                hasMorePages = false;
            }
        } catch (error) {
            console.error(`  -> Error on page ${page} for ${baseUrl}:`, error);
            hasMorePages = false; // Stop on error
        }
    }
    return { verses: allItems };
}

async function generateVersePageMap() {
    const versePageMap = {};
    const totalPages = 604;
    console.log(`\n[EXTRA] Generating Verse-to-Page Map...`);
    for (let i = 1; i <= totalPages; i++) {
        const data = await fetchAllPaginated(`${API_BASE}/verses/by_page/${i}?fields=text_uthmani`);
        if (data.verses) {
            data.verses.forEach(verse => {
                versePageMap[verse.verse_key] = verse.page_number;
            });
        }
        console.log(`  Processed page ${i}/${totalPages}`);
    }
    const sortedKeys = Object.keys(versePageMap).sort((a, b) => {
        const [aSurah, aVerse] = a.split(':').map(Number);
        const [bSurah, bVerse] = b.split(':').map(Number);
        if (aSurah !== bSurah) return aSurah - bSurah;
        return aVerse - bVerse;
    });
    const sortedMap = {};
    for (const key of sortedKeys) {
        sortedMap[key] = versePageMap[key];
    }
    await fs.writeFile(path.join(OUTPUT_DIR, 'verse_page_map.json'), JSON.stringify(sortedMap, null, 2));
    console.log(`  -> Saved verse_page_map.json with ${Object.keys(sortedMap).length} entries.`);
}

async function downloadAllData() {
    try {
        console.log('Starting full Quran data download...');
        await ensureDir(OUTPUT_DIR);
        const quranDir = path.join(OUTPUT_DIR, 'quran');
        await ensureDir(quranDir);

        console.log('\n[1/5] Fetching metadata...');
        await fetchAndSave(`${API_BASE}/chapters`, path.join(quranDir, 'chapters.json'));
        await fetchAndSave(`${API_BASE}/juzs`, path.join(quranDir, 'juzs.json'));
        await fetchAndSave('https://raw.githubusercontent.com/bayan-quran/resources-v1/main/surah-info.json', path.join(OUTPUT_DIR, 'surah_info.json'));
        await fetchAndSave('https://api.quran.com/api/v4/resources/hizb_data', path.join(OUTPUT_DIR, 'hizb_data.json'));

        console.log('\n[2/5] Fetching Arabic Texts by Surah...');
        const textDirs = ['text_uthmani', 'text_indopak', 'tajweed'];
        const textEndpoints = ['uthmani', 'indopak', 'imlaei'];
        for (let j = 0; j < textDirs.length; j++) {
            const dirName = textDirs[j];
            const endpoint = textEndpoints[j];
            console.log(`  Downloading for ${dirName}...`);
            const textDir = path.join(quranDir, dirName);
            await ensureDir(textDir);
            for (let i = 1; i <= 114; i++) {
                const data = await fetchAllPaginated(`${API_BASE}/quran/verses/${endpoint}?chapter_number=${i}`);
                await fs.writeFile(path.join(textDir, `${i}.json`), JSON.stringify(data, null, 2));
                console.log(`    - Surah ${i} done.`)
            }
        }

        console.log('\n[3/5] Fetching verse metadata by Juz...');
        const juzDir = path.join(quranDir, 'by_juz');
        await ensureDir(juzDir);
        for (let i = 1; i <= 30; i++) {
            const data = await fetchAllPaginated(`${API_BASE}/verses/by_juz/${i}?words=false&fields=v1_page`);
            await fs.writeFile(path.join(juzDir, `${i}.json`), JSON.stringify(data, null, 2));
             console.log(`    - Juz ${i} done.`)
        }

        console.log('\n[4/5] Fetching verse metadata by Hizb...');
        const hizbDir = path.join(quranDir, 'by_hizb');
        await ensureDir(hizbDir);
        for (let i = 1; i <= 60; i++) {
            const data = await fetchAllPaginated(`${API_BASE}/verses/by_hizb/${i}?words=false&fields=v1_page`);
            await fs.writeFile(path.join(hizbDir, `${i}.json`), JSON.stringify(data, null, 2));
            console.log(`    - Hizb ${i} done.`)
        }
        
        console.log('\n[5/5] Generating verse to page map...');
        await generateVersePageMap();

        console.log('\nFull Quran data download completed successfully!');

    } catch (error) {
        console.error('\nAn error occurred during the full data download process:', error);
    }
}

downloadAllData();
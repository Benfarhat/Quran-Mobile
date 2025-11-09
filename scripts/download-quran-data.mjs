import fs from 'fs/promises';
import path from 'path';

const API_BASE = 'https://api.quran.com/api/v4';
const OUTPUT_DIR = path.resolve('public/data/quran');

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
            return;
        }
        const data = await response.json();
        await fs.writeFile(filePath, JSON.stringify(data, null, 2));
        console.log(`  -> Saved to ${path.relative(process.cwd(), filePath)}`);
    } catch (error) {
        console.error(`  -> Error processing ${url}:`, error);
    }
}

async function fetchAllPaginated(baseUrl) {
    let allItems = [];
    let page = 1;
    let hasMorePages = true;
    console.log(`   Fetching all pages from ${baseUrl}...`);

    while (hasMorePages) {
        const url = baseUrl.includes('?') ? `${baseUrl}&page=${page}&per_page=50` : `${baseUrl}?page=${page}&per_page=50`;
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`API call failed for page ${page}: ${response.status}`);
            }
            const data = await response.json();
            const items = data.verses || data.results || [];
            allItems.push(...items);
            
            if (data.pagination && data.pagination.next_page) {
                page = data.pagination.next_page;
            } else {
                hasMorePages = false;
            }
        } catch (error) {
            console.error(`  -> Error on page ${page} for ${url}:`, error);
            hasMorePages = false; // Stop on error
        }
    }
    return { verses: allItems };
}

async function downloadAllData() {
    try {
        console.log('Starting full Quran data download...');
        await ensureDir(OUTPUT_DIR);

        console.log('\n[1/8] Fetching Surah list...');
        await fetchAndSave(`${API_BASE}/chapters`, path.join(OUTPUT_DIR, 'chapters.json'));

        console.log('\n[2/8] Fetching Juz list...');
        await fetchAndSave(`${API_BASE}/juzs`, path.join(OUTPUT_DIR, 'juzs.json'));
        
        console.log('\n[3/8] Fetching Uthmani Arabic text by Surah...');
        const uthmaniDir = path.join(OUTPUT_DIR, 'text_uthmani');
        await ensureDir(uthmaniDir);
        for (let i = 1; i <= 114; i++) {
            console.log(`   Fetching Uthmani Surah ${i}...`);
            const data = await fetchAllPaginated(`${API_BASE}/quran/verses/uthmani?chapter_number=${i}`);
            await fs.writeFile(path.join(uthmaniDir, `${i}.json`), JSON.stringify(data, null, 2));
        }

        console.log('\n[4/8] Fetching IndoPak Arabic text by Surah...');
        const indopakDir = path.join(OUTPUT_DIR, 'text_indopak');
        await ensureDir(indopakDir);
        for (let i = 1; i <= 114; i++) {
            console.log(`   Fetching IndoPak Surah ${i}...`);
            const data = await fetchAllPaginated(`${API_BASE}/quran/verses/indopak?chapter_number=${i}`);
            await fs.writeFile(path.join(indopakDir, `${i}.json`), JSON.stringify(data, null, 2));
        }

        console.log('\n[5/8] Fetching Tajweed text by Surah...');
        const tajweedDir = path.join(OUTPUT_DIR, 'tajweed');
        await ensureDir(tajweedDir);
        for (let i = 1; i <= 114; i++) {
            console.log(`   Fetching Tajweed Surah ${i}...`);
            const data = await fetchAllPaginated(`${API_BASE}/quran/verses/imlaei?chapter_number=${i}`);
            await fs.writeFile(path.join(tajweedDir, `${i}.json`), JSON.stringify(data, null, 2));
        }

        console.log('\n[6/8] Fetching verses metadata by Juz...');
        const juzDir = path.join(OUTPUT_DIR, 'by_juz');
        await ensureDir(juzDir);
        for (let i = 1; i <= 30; i++) {
            console.log(`   Fetching Juz ${i}...`);
            const data = await fetchAllPaginated(`${API_BASE}/verses/by_juz/${i}?words=true&fields=text_uthmani,text_indopak`);
            await fs.writeFile(path.join(juzDir, `${i}.json`), JSON.stringify(data, null, 2));
        }

        console.log('\n[7/8] Fetching verses metadata by Hizb...');
        const hizbDir = path.join(OUTPUT_DIR, 'by_hizb');
        await ensureDir(hizbDir);
        for (let i = 1; i <= 60; i++) {
            console.log(`   Fetching Hizb ${i}...`);
            const data = await fetchAllPaginated(`${API_BASE}/verses/by_hizb/${i}?words=true&fields=text_uthmani,text_indopak`);
            await fs.writeFile(path.join(hizbDir, `${i}.json`), JSON.stringify(data, null, 2));
        }
        
        console.log('\n[8/8] Fetching additional required files...');
        await fetchAndSave('https://api.quran.com/api/v4/resources/verse_page_map', path.join(OUTPUT_DIR, '..' , 'verse_page_map.json'));
        await fetchAndSave('https://api.quran.com/api/v4/resources/hizb_data', path.join(OUTPUT_DIR, '..' , 'hizb_data.json'));
        await fetchAndSave('https://raw.githubusercontent.com/bayan-quran/resources-v1/main/surah-info.json', path.join(OUTPUT_DIR, '..' , 'surah_info.json'));

        console.log('\nFull Quran data download completed successfully!');

    } catch (error) {
        console.error('\nAn error occurred during the full data download process:', error);
    }
}

downloadAllData();

import fs from 'fs/promises';
import path from 'path';

const API_BASE = 'https://api.quran.com/api/v4';
const OUTPUT_FILE = path.resolve('public/data/verse_page_map.json');

async function fetchAllVersePageMappings() {
  const versePageMap = {};
  const totalPages = 604;

  console.log(`Starting to fetch verse to page mappings for all ${totalPages} pages...`);

  for (let page = 1; page <= totalPages; page++) {
    try {
      const response = await fetch(`${API_BASE}/verses/by_page/${page}?per_page=300`);
      if (!response.ok) {
        throw new Error(`API call failed for page ${page}: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.verses && data.verses.length > 0) {
        data.verses.forEach(verse => {
          versePageMap[verse.verse_key] = verse.page_number;
        });
        console.log(`Processed page ${page} - found ${data.verses.length} verses.`);
      } else {
          console.log(`Page ${page} seems to be empty or finished.`);
      }

    } catch (error) {
      console.error(`  -> Error on page ${page}:`, error);
      // We continue to the next page even if one fails
    }
  }

  return versePageMap;
}

async function generateMap() {
  try {
    const verseMap = await fetchAllVersePageMappings();
    
    const sortedKeys = Object.keys(verseMap).sort((a, b) => {
        const [aSurah, aVerse] = a.split(':').map(Number);
        const [bSurah, bVerse] = b.split(':').map(Number);
        if (aSurah !== bSurah) {
            return aSurah - bSurah;
        }
        return aVerse - bVerse;
    });

    const sortedMap = {};
    for (const key of sortedKeys) {
        sortedMap[key] = verseMap[key];
    }

    await fs.writeFile(OUTPUT_FILE, JSON.stringify(sortedMap, null, 2));
    console.log(`\nSuccessfully generated and saved verse_page_map.json with ${Object.keys(sortedMap).length} entries.`);

  } catch (error) {
    console.error('\nAn error occurred during the map generation process:', error);
  }
}

generateMap();
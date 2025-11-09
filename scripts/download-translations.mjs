import fs from 'fs/promises';
import path from 'path';

// Helper to ensure a directory exists
async function ensureDir(dirPath) {
  try {
    await fs.access(dirPath);
  } catch (e) {
    await fs.mkdir(dirPath, { recursive: true });
  }
}

// Main function to download all translations
async function downloadAllTranslations() {
  try {
    console.log('Starting translation download from alquran.cloud...');

    const manifestPath = path.resolve('public/translations/translations.json');
    const manifestFile = await fs.readFile(manifestPath, 'utf-8');
    const translations = JSON.parse(manifestFile);

    console.log(`Found ${translations.length} translations to process.`);

    for (const translation of translations) {
      const { id, slug, language_name, name } = translation;
      console.log(`\nProcessing ${name} (${language_name}, slug: ${slug})...`);

      const apiUrl = `http://api.alquran.cloud/v1/quran/${slug}`;
      const response = await fetch(apiUrl);

      if (!response.ok) {
        console.error(`  -> Failed to fetch translation for slug ${slug}. Status: ${response.status}`);
        continue;
      }

      const data = await response.json();

      if (data.code !== 200 || data.status !== "OK") {
        console.error(`  -> API returned an error for slug ${slug}: ${data.data}`);
        continue;
      }

      const allAyahs = [];
      for (const surah of data.data.surahs) {
        for (const ayah of surah.ayahs) {
          allAyahs.push({
            resource_id: id, // Use the ID from our manifest
            text: ayah.text,
            verse_key: `${surah.number}:${ayah.numberInSurah}`
          });
        }
      }

      const formattedData = { translations: allAyahs };

      const dirPath = path.resolve(`public/translations/${language_name}`);
      const filePath = path.resolve(dirPath, `${id}.json`);

      await ensureDir(dirPath);
      await fs.writeFile(filePath, JSON.stringify(formattedData, null, 2));

      console.log(`  -> Successfully saved to ${path.relative(process.cwd(), filePath)}`);
    }

    console.log('\nAll translations processed and saved successfully!');

  } catch (error) {
    console.error('\nAn error occurred during the download process:', error);
  }
}

downloadAllTranslations();

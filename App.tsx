import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import SurahList from './components/SurahList';
import ReadingView from './components/ReadingView';
import SettingsModal from './components/SettingsModal';
import { Surah, JuzData, Hizb, Bookmark, SearchResult, ReadingMode, NavigationMode } from './types';
import { useI18n } from './contexts/I18nContext';
import NavigationModeSelector from './components/NavigationModeSelector';
import JuzList from './components/JuzList';
import HizbList from './components/HizbList';
import PageView from './components/PageView';
import BookmarkList from './components/BookmarkList';
import SearchInput from './components/SearchInput';
import SearchResults from './components/SearchResults';
import { useSurahs } from './hooks/useSurahs';

type View = NavigationMode | 'reading';

const App: React.FC = () => {
  const [view, setView] = useState<View>('surah');
  const [selection, setSelection] = useState<{ mode: ReadingMode; id: number; title: string; verseKey?: string } | null>(null);
  
  const { surahs, surahMap, loading, error } = useSurahs();
  
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { t } = useI18n();

  useEffect(() => {
    // Scroll to top when the main view changes to prevent scroll position bleed
    window.scrollTo(0, 0);
  }, [view]);
  
  const handleSelectSurah = (surah: Surah) => {
    setSelection({ mode: 'surah', id: surah.id, title: surah.name_simple });
    setView('reading');
  };

  const handleSelectJuz = (juz: JuzData) => {
    setSelection({ mode: 'juz', id: juz.juz_number, title: `${t('juz_title', 'Juz\' {number}').replace('{number}', juz.juz_number.toString())}` });
    setView('reading');
  };
  
  const handleSelectHizb = (hizb: Hizb) => {
    setSelection({ mode: 'hizb', id: hizb.hizb_number, title: `${t('hizb_nav_label', 'Hizb')} ${hizb.hizb_number}` });
    setView('reading');
  };
  
  const handleSelectPage = (page: { page_number: number }) => {
    setSelection({ mode: 'page', id: page.page_number, title: `${t('page_nav_label', 'Page')} ${page.page_number}` });
    setView('reading');
  };
  
  const handleSelectBookmark = (bookmark: Bookmark) => {
    setSelection({ 
      mode: 'surah', 
      id: bookmark.surah, 
      title: bookmark.surahName,
      verseKey: `${bookmark.surah}:${bookmark.verse}`
    });
    setView('reading');
  };

  const handleSelectSearchResult = (result: SearchResult) => {
    const [surahId] = result.verse_key.split(':').map(Number);
    const surah = surahMap.get(surahId);
    if (!surah) {
        console.error(`Could not find surah with id ${surahId} for search result.`);
        return;
    }

    setSelection({
      mode: 'surah',
      id: surah.id,
      title: surah.name_simple,
      verseKey: result.verse_key,
    });
    setView('reading');
    setSearchQuery('');
  };

  const handleBack = () => {
    const previousView = selection?.mode || 'surah';
    setView(previousView);
    setSelection(null);
  };

  const getHeaderTitle = () => {
    if (view === 'reading' && selection) {
      return selection.title;
    }
    return t('quran_reader_title');
  };
  
  useEffect(() => {
    if (view === 'reading') {
        setSearchQuery('');
    }
  }, [view]);

  return (
    <div className="bg-slate-50 dark:bg-black min-h-screen font-sans text-slate-800 dark:text-slate-200">
      <Header
        title={getHeaderTitle()}
        showBackButton={view === 'reading'}
        onBack={handleBack}
        onOpenSettings={() => setIsSettingsOpen(true)}
        showDisplayModeToggle={view === 'reading'}
      />
      <main className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 pt-6 sm:pt-8">
        {view === 'reading' && selection ? (
          <ReadingView
            key={`${selection.mode}-${selection.id}-${selection.verseKey || 'initial'}`}
            mode={selection.mode}
            id={selection.id}
            surahMap={surahMap}
            scrollToVerseKey={selection.verseKey || null}
            onViewLoaded={() => {
              if (selection.verseKey) {
                setSelection(s => s ? { ...s, verseKey: undefined } : null);
              }
            }}
          />
        ) : (
          <>
            <div className="mb-6">
              <SearchInput query={searchQuery} onQueryChange={setSearchQuery} />
            </div>

            {searchQuery ? (
              <SearchResults query={searchQuery} onSelectResult={handleSelectSearchResult} />
            ) : (
              <>
                <NavigationModeSelector currentMode={view} onSelectMode={(mode) => setView(mode)} />
                <div className="mt-6">
                  {view === 'surah' && <SurahList surahs={surahs} onSelectSurah={handleSelectSurah} loading={loading} error={error} />}
                  {view === 'juz' && <JuzList onSelectJuz={handleSelectJuz} />}
                  {view === 'hizb' && <HizbList onSelectHizb={handleSelectHizb} />}
                  {view === 'page' && <PageView onSelectPage={handleSelectPage} />}
                  {view === 'bookmark' && <BookmarkList onSelectBookmark={handleSelectBookmark} />}
                </div>
              </>
            )}
          </>
        )}
      </main>
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </div>
  );
};

export default App;
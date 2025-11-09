import React, { useState, useEffect } from 'react';
import { useDebounce } from '../hooks/useDebounce';
// import { searchQuran } from '../services/quranApi'; // Temporarily disabled for offline-first approach
import { SearchResult } from '../types';
import { useI18n } from '../contexts/I18nContext';

interface SearchResultsProps {
  query: string;
  onSelectResult: (result: SearchResult) => void;
}

const LoadingSkeleton: React.FC = () => (
    <div className="animate-pulse bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md">
        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-24 mb-3"></div>
        <div className="space-y-2">
            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-5/6"></div>
        </div>
    </div>
);

const SearchResults: React.FC<SearchResultsProps> = ({ query, onSelectResult }) => {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debouncedQuery = useDebounce(query, 500);
  const { locale, t } = useI18n();

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }

    const performSearch = async () => {
      setLoading(true);
      setError(t('search_unavailable_offline', 'Search is not available in offline mode.')); 
      setResults([]);
      setLoading(false);
    };

    performSearch();
  }, [debouncedQuery, locale, t]);


  if (error) {
    return <div className="text-center py-10 px-4"><p className="text-amber-600 bg-amber-100 dark:bg-amber-900/50 p-4 rounded-lg">{error}</p></div>;
  }
  
  return null; // Do not render anything for now
};

export default SearchResults;

import React from 'react';
import { useI18n } from '../contexts/I18nContext';
import SearchIcon from './icons/SearchIcon';
import XCircleIcon from './icons/XCircleIcon';

interface SearchInputProps {
  query: string;
  onQueryChange: (query: string) => void;
}

const SearchInput: React.FC<SearchInputProps> = ({ query, onQueryChange }) => {
  const { t } = useI18n();

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
        <SearchIcon className="h-5 w-5 text-slate-400" />
      </div>
      <input
        type="search"
        name="search"
        id="search"
        className="block w-full rounded-md border-0 bg-white dark:bg-slate-800 py-2.5 pl-10 pr-10 text-slate-900 dark:text-slate-100 shadow-sm ring-1 ring-inset ring-slate-300 dark:ring-slate-700 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-emerald-600 sm:text-sm sm:leading-6"
        placeholder={t('search_placeholder', 'Search for a verse...')}
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        aria-label={t('search_label', 'Search')}
      />
      {query && (
        <button
          onClick={() => onQueryChange('')}
          className="absolute inset-y-0 right-0 flex items-center pr-3"
          aria-label={t('clear_search_label', 'Clear search')}
        >
          <XCircleIcon className="h-5 w-5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" />
        </button>
      )}
    </div>
  );
};

export default SearchInput;

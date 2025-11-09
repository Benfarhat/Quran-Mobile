import React from 'react';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import BookOpenIcon from './icons/BookOpenIcon';
import SettingsIcon from './icons/SettingsIcon';
import { useI18n } from '../contexts/I18nContext';
import { useSettings } from '../contexts/SettingsContext';
import TextViewIcon from './icons/TextViewIcon';
import BookViewIcon from './icons/BookViewIcon';
import { DisplayMode } from '../types';

interface HeaderProps {
  title: string;
  showBackButton: boolean;
  onBack: () => void;
  onOpenSettings: () => void;
  showDisplayModeToggle?: boolean;
}

const Header: React.FC<HeaderProps> = ({ title, showBackButton, onBack, onOpenSettings, showDisplayModeToggle }) => {
  const { t, direction } = useI18n();
  const { displayMode, setDisplayMode } = useSettings();
  
  const buttonClasses = `p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-full`;

  const toggleButtonClass = (isActive: boolean) => 
      `p-2 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${
      isActive ? 'bg-emerald-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'}`;

  const handleDisplayModeChange = (newMode: DisplayMode) => {
    setDisplayMode(newMode);
  };

  return (
    <header className="sticky top-0 z-20 bg-slate-100/80 dark:bg-slate-900/80 backdrop-blur-md shadow-sm">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            {showBackButton ? (
              <button
                onClick={onBack}
                className={`${buttonClasses} ${direction === 'ltr' ? '-ml-2' : '-mr-2'}`}
                aria-label={t('go_back_label')}
              >
                <ArrowLeftIcon className={direction === 'rtl' ? 'transform scale-x-[-1]' : ''} />
              </button>
            ) : (
               <BookOpenIcon />
            )}
            <h1 className={`text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 ${direction === 'ltr' ? 'ml-3' : 'mr-3'}`}>{title}</h1>
          </div>
          <div className="flex items-center space-x-1 sm:space-x-2">
            {showDisplayModeToggle && (
                <div className="flex items-center gap-2 p-1 bg-slate-200 dark:bg-slate-800 rounded-full">
                    <button onClick={() => handleDisplayModeChange('text')} className={toggleButtonClass(displayMode === 'text')} aria-pressed={displayMode === 'text'}>
                        <TextViewIcon className="h-5 w-5" />
                    </button>
                    <button onClick={() => handleDisplayModeChange('image')} className={toggleButtonClass(displayMode === 'image')} aria-pressed={displayMode === 'image'}>
                        <BookViewIcon className="h-5 w-5" />
                    </button>
                </div>
            )}
             <button
                onClick={onOpenSettings}
                className={buttonClasses}
                aria-label={t('open_settings_label')}
              >
                <SettingsIcon />
              </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
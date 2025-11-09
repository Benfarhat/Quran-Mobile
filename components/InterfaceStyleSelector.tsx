import React from 'react';
import { useSettings, } from '../contexts/SettingsContext';
import { useI18n } from '../contexts/I18nContext';
import { InterfaceStyle } from '../types';

const InterfaceStyleSelector: React.FC = () => {
  const { interfaceStyle, setInterfaceStyle } = useSettings();
  const { t } = useI18n();
  const styles: {key: InterfaceStyle, label: string}[] = [
    { key: 'squared', label: t('style_squared', 'Squared') },
    { key: 'rounded', label: t('style_rounded', 'Rounded') }
  ];

  const getButtonClass = (styleKey: InterfaceStyle) => {
    const baseClass = "w-full px-4 py-2 text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800";
    if (interfaceStyle === styleKey) {
      return `${baseClass} bg-emerald-600 text-white shadow-md`;
    }
    return `${baseClass} bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600`;
  };

  return (
    <div className="flex justify-center">
      <div className="inline-flex w-full rounded-lg shadow-sm" role="group">
        {styles.map(({ key, label }, index) => (
          <button
            key={key}
            type="button"
            onClick={() => setInterfaceStyle(key)}
            className={`${getButtonClass(key)} ${index === 0 ? 'rounded-l-lg' : ''} ${index === styles.length - 1 ? 'rounded-r-lg' : ''} ${index > 0 ? 'border-l border-slate-200 dark:border-slate-600' : ''}`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default InterfaceStyleSelector;
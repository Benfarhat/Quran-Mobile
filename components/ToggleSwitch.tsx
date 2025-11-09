import React from 'react';

interface ToggleSwitchProps {
  label: string;
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ label, enabled, onChange }) => {
  const handleToggle = () => {
    onChange(!enabled);
  };

  return (
    <div
      onClick={handleToggle}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          handleToggle();
          e.preventDefault();
        }
      }}
      role="switch"
      aria-checked={enabled}
      aria-label={label}
      tabIndex={0}
      className="flex items-center justify-between cursor-pointer w-full focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800 rounded-md"
    >
      <span className="text-slate-700 dark:text-slate-300 font-medium">
        {label}
      </span>
      <div
        className={`${
          enabled ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-600'
        } relative inline-flex items-center h-6 rounded-full w-11 transition-colors duration-200`}
      >
        <span
          className={`${
            enabled ? 'translate-x-6' : 'translate-x-1'
          } inline-block w-4 h-4 transform bg-white rounded-full transition-transform duration-200`}
        />
      </div>
    </div>
  );
};

export default ToggleSwitch;

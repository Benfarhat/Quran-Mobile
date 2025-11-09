import React from 'react';

interface FontSizeSliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
}

const FontSizeSlider: React.FC<FontSizeSliderProps> = ({ label, value, onChange }) => {
  return (
    <div>
      <label htmlFor={`font-size-${label}`} className="flex justify-between items-center text-slate-700 dark:text-slate-300 font-medium mb-2">
        <span>{label}</span>
        <span className="text-sm text-slate-500 dark:text-slate-400">{value}%</span>
      </label>
      <input
        id={`font-size-${label}`}
        type="range"
        min="80"
        max="200"
        step="5"
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value, 10))}
        className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-600"
      />
    </div>
  );
};

export default FontSizeSlider;

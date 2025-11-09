
import { useState, useEffect } from 'react';
import { Orientation } from '../types';

const getOrientation = (): Orientation => {
  if (typeof window === 'undefined') {
    return 'portrait';
  }
  return window.matchMedia("(orientation: portrait)").matches ? 'portrait' : 'landscape';
};

export const useOrientation = (): Orientation => {
  const [orientation, setOrientation] = useState<Orientation>(getOrientation());

  useEffect(() => {
    const mediaQuery = window.matchMedia("(orientation: portrait)");
    
    const handler = (e: MediaQueryListEvent) => {
      setOrientation(e.matches ? 'portrait' : 'landscape');
    };

    mediaQuery.addEventListener('change', handler);

    // Initial check
    setOrientation(mediaQuery.matches ? 'portrait' : 'landscape');

    return () => {
      mediaQuery.removeEventListener('change', handler);
    };
  }, []);

  return orientation;
};

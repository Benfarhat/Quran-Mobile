import React, { useState, useEffect, useRef } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { getPage } from '../services/offlineDb';

interface QuranImageViewerProps {
  currentPage: number;
  onPageChange: (newPage: number) => void;
}

const QuranImageViewer: React.FC<QuranImageViewerProps> = ({ currentPage, onPageChange }) => {
  const { pageStyle } = useSettings();
  const [isLoading, setIsLoading] = useState(true);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchMoveX, setTouchMoveX] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const getRemoteImageUrl = (style: string, pageNumber: number): string => {
    const baseUrl = 'https://raw.githubusercontent.com/Benfarhat/Quran-pages/master';
    const styleLower = style.toLowerCase();

    if (styleLower === 'hafs') {
        return `${baseUrl}/Hafs/${pageNumber}.jpg`;
    }
    if (styleLower === 'warsh') {
        return `${baseUrl}/Warsh/${pageNumber}.jpg`;
    }
    if (styleLower === 'tajweed') {
        return `${baseUrl}/Tajweed/${pageNumber}.jpg`;
    }
    return `${baseUrl}/Hafs/${pageNumber}.jpg`;
  };
  
  useEffect(() => {
    let objectUrl: string | null = null;
    
    const loadImage = async () => {
        setIsLoading(true);
        setImageUrl(null);
        try {
            const cachedPageBlob = await getPage(currentPage);
            if (cachedPageBlob) {
                objectUrl = URL.createObjectURL(cachedPageBlob);
                setImageUrl(objectUrl);
            } else {
                setImageUrl(getRemoteImageUrl(pageStyle, currentPage));
            }
        } catch (error) {
            console.error(`Failed to load page ${currentPage} from cache, falling back to network.`, error);
            setImageUrl(getRemoteImageUrl(pageStyle, currentPage));
        }
    };

    loadImage();

    return () => {
        if (objectUrl) {
            URL.revokeObjectURL(objectUrl);
        }
    };
  }, [currentPage, pageStyle]);
  
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.targetTouches[0].clientX);
    setTouchMoveX(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchMoveX(e.targetTouches[0].clientX);
  };
  
  const handleTouchEnd = () => {
    if (touchStartX === null || touchMoveX === null) return;

    const deltaX = touchMoveX - touchStartX;
    const swipeThreshold = 50; 

    if (deltaX > swipeThreshold) { 
      onPageChange(Math.max(1, currentPage - 1));
    } else if (deltaX < -swipeThreshold) { 
      onPageChange(Math.min(604, currentPage + 1));
    }

    setTouchStartX(null);
    setTouchMoveX(null);
  };
  
  const getTransformStyle = () => {
    if (touchStartX !== null && touchMoveX !== null) {
      const deltaX = touchMoveX - touchStartX;
      return { transform: `translateX(${deltaX}px)`, transition: 'none' };
    }
    return { transform: 'translateX(0)', transition: 'transform 0.3s ease-out' };
  };

  return (
    <div 
        ref={containerRef}
        className="relative select-none overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
    >
        <div style={getTransformStyle()}>
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-100 dark:bg-slate-800">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
              </div>
            )}
            {imageUrl && (
              <img
                key={`${pageStyle}-${currentPage}`}
                src={imageUrl}
                alt={`Page ${currentPage} of the Quran (${pageStyle})`}
                className="w-full h-auto rounded-lg shadow-lg"
                onLoad={() => setIsLoading(false)}
                onError={(e) => {
                    setIsLoading(false);
                    console.error(`Failed to load image: ${imageUrl}`);
                    (e.target as HTMLImageElement).src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
                }}
                draggable="false"
              />
            )}
        </div>
    </div>
  );
};

export default QuranImageViewer;
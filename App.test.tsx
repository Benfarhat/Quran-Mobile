/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { jest, describe, beforeEach, test, expect } from '@jest/globals';
import App from './App';
import * as quranApi from './services/quranApi';
import { Surah } from './types';

// Mock the API functions
jest.mock('./services/quranApi');

const mockedFetchAllSurahs = quranApi.fetchAllSurahs as jest.Mock;
const mockedFetchVersePageMap = quranApi.fetchVersePageMap as jest.Mock;
const mockedFetchVersesForSurah = quranApi.fetchVersesForSurah as jest.Mock;
const mockedFetchJuzs = quranApi.fetchJuzs as jest.Mock;
const mockedFetchHizbData = quranApi.fetchHizbData as jest.Mock;
const mockedFetchSurahInfo = quranApi.fetchSurahInfo as jest.Mock;

const mockSurahs: Surah[] = [
    { id: 1, name_simple: 'Al-Fatihah', translated_name: { name: 'The Opener', language_name: 'en' }, verses_count: 7, pages: [1,1], bismillah_pre: false, name_arabic: 'الفاتحة', name_complex: 'Al-Fātiḥah', revelation_order: 5, revelation_place: 'makkah' },
    { id: 2, name_simple: 'Al-Baqarah', translated_name: { name: 'The Cow', language_name: 'en' }, verses_count: 286, pages: [2, 49], bismillah_pre: true, name_arabic: 'البقرة', name_complex: 'Al-Baqarah', revelation_order: 87, revelation_place: 'madinah' },
    { id: 3, name_simple: 'Ali \'Imran', translated_name: { name: 'Family of Imran', language_name: 'en' }, verses_count: 200, pages: [50, 76], bismillah_pre: true, name_arabic: 'آل عمران', name_complex: 'Āli-ʻImrān', revelation_order: 89, revelation_place: 'madinah' },
];

const mockEmptyVerses = [{ id: 1, verse_key: '1:1', text_uthmani: '...', words: [] }];

describe('App Component Integration Tests', () => {
    beforeEach(() => {
        // Reset mocks before each test
        jest.clearAllMocks();
        
        // Mock IntersectionObserver
        const mockIntersectionObserver = jest.fn();
        mockIntersectionObserver.mockReturnValue({
            observe: () => null,
            unobserve: () => null,
            disconnect: () => null,
        });
        window.IntersectionObserver = mockIntersectionObserver;
        
        // Mock scrollTo
        window.scrollTo = jest.fn();

        // Provide default mocks for all API calls used by the App
        mockedFetchAllSurahs.mockResolvedValue(mockSurahs);
        mockedFetchVersesForSurah.mockResolvedValue(mockEmptyVerses);
        mockedFetchVersePageMap.mockResolvedValue({ '1:1': 1 });
        mockedFetchJuzs.mockResolvedValue([]);
        mockedFetchHizbData.mockResolvedValue([]);
        mockedFetchSurahInfo.mockResolvedValue({});
    });

    test('should display the correct number of surahs fetched from the API', async () => {
        render(<App />);

        // Wait for the surah names to appear, confirming the list has loaded
        await screen.findByText('Al-Fatihah');
        await screen.findByText('Al-Baqarah');
        await screen.findByText('Ali \'Imran');

        // Find all elements that are implicitly buttons and contain the verse count,
        // which is a unique characteristic of the surah list items.
        const surahItems = screen.getAllByText(/verses/i);
        
        // Assert that the number of items found matches the mock data length
        expect(surahItems).toHaveLength(mockSurahs.length);
    });

    test('should scroll to the top when navigating between main view and reading view', async () => {
        render(<App />);

        // Wait for the surah list to load
        const surahButton = await screen.findByText('Al-Fatihah');
        
        // The first call comes from the initial render of App.tsx
        expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
        (window.scrollTo as jest.Mock).mockClear(); // Clear mock calls for the next assertion

        // Navigate to ReadingView
        fireEvent.click(surahButton);

        // Wait for reading view to appear
        await screen.findByText('1:1');

        // Check that navigating to the reading view triggered a scroll to top
        expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
        (window.scrollTo as jest.Mock).mockClear();

        // Simulate scrolling down
        fireEvent.scroll(window, { target: { scrollY: 500 } });

        // Navigate back to the main menu
        const backButton = screen.getByRole('button', { name: /go back|retour/i });
        fireEvent.click(backButton);
        
        // Wait for the surah list to reappear
        await screen.findByText('Al-Fatihah');
        
        // Check that navigating back to the list view triggered another scroll to top
        expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
    });
});

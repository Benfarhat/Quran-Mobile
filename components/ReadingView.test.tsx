/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { jest, describe, beforeEach, test, expect } from '@jest/globals';
import ReadingView from './ReadingView';
import { SettingsProvider } from '../contexts/SettingsContext';
import { I18nProvider } from '../contexts/I18nContext';
import * as quranApi from '../services/quranApi';
import { Surah } from '../types';

// Mock the API functions
jest.mock('../services/quranApi');
const mockedFetchVersePageMap = quranApi.fetchVersePageMap as jest.Mock;
const mockedFetchVersesForSurah = quranApi.fetchVersesForSurah as jest.Mock;

// Mock data for Surah An-Nisa (ID 4), which starts on page 77
const mockSurahMap = new Map<number, Surah>([
    [4, { 
        id: 4, 
        name_simple: "An-Nisa", 
        name_arabic: "النساء",
        verses_count: 176,
        bismillah_pre: true,
        revelation_place: 'madinah',
        revelation_order: 92,
        pages: [77, 106],
        name_complex: 'An-Nisāʼ',
        translated_name: { language_name: 'en', name: 'The Women' }
    }]
]);

const mockAnNisaVerses = [
    { id: 494, verse_key: '4:1', text_uthmani: '...', words: [] },
    { id: 495, verse_key: '4:2', text_uthmani: '...', words: [] },
];

const mockVersePageMap = {
    '4:1': 77,
    '4:2': 77,
};

// A helper component to wrap our component in necessary providers for testing
const renderWithProviders = (ui: React.ReactElement) => {
    return render(
        <I18nProvider>
            <SettingsProvider>
                {ui}
            </SettingsProvider>
        </I18nProvider>
    );
};

describe('ReadingView Component', () => {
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
    });

    test('should switch to image view on the correct starting page of a surah', async () => {
        // Arrange: Mock API calls to return data for Surah An-Nisa
        mockedFetchVersePageMap.mockResolvedValue(mockVersePageMap);
        mockedFetchVersesForSurah.mockResolvedValue(mockAnNisaVerses);

        renderWithProviders(
            <ReadingView
                mode="surah"
                id={4} // Surah An-Nisa
                surahMap={mockSurahMap}
                scrollToVerseKey={null}
                onViewLoaded={() => {}}
            />
        );

        // Act 1: Wait for the text view to load its content
        // The first verse card should be visible
        await waitFor(() => {
            expect(screen.getByText('4:1')).toBeInTheDocument();
        });

        // Act 2: Find the button to switch to image view and click it.
        // We use 'aria-pressed' to distinguish the buttons.
        const imageViewButton = screen.getByRole('button', { pressed: false, name: '' });
        fireEvent.click(imageViewButton);

        // Assert: Check if the image view is now displaying the correct page number
        await waitFor(() => {
            // After switching, the component should show "Page 77"
            // The text comes from the combination of two elements, so we use a custom text matcher.
            const pageNumberDisplay = screen.getByText((content, element) => {
                const hasPageText = content.startsWith('Page') || content.startsWith('الصفحة'); // Handle different languages
                const hasPageNumber = element?.textContent?.includes('77');
                return hasPageText && hasPageNumber;
            });
            expect(pageNumberDisplay).toBeInTheDocument();
            
            // Also assert that it's NOT displaying page 1
            expect(screen.queryByText(/Page 1/i)).not.toBeInTheDocument();
        });
    });
});
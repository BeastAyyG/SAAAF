import { describe, it, expect, vi } from 'vitest';
import { translateAction } from '../app/actions/translate';

// translateAction now uses AWS Translate via lib/aws-translate, not Gemini.
// Mock that module instead of @google/generative-ai.
const mockTranslateToEnglish = vi.fn();

vi.mock('@/lib/aws-translate', () => ({
    translateToEnglish: (...args: unknown[]) => mockTranslateToEnglish(...args),
    translateFromEnglish: vi.fn(),
}));

describe('translateAction', () => {
    it('returns empty string for empty input', async () => {
        const result = await translateAction('');
        expect(result).toBe('');
    });

    it('returns translated text on success', async () => {
        mockTranslateToEnglish.mockResolvedValueOnce('My name is SAAAF');

        const result = await translateAction('Mera naam SAAAF hai');
        expect(mockTranslateToEnglish).toHaveBeenCalledWith('Mera naam SAAAF hai');
        expect(result).toBe('My name is SAAAF');
    });

    it('returns original text on error', async () => {
        mockTranslateToEnglish.mockRejectedValueOnce(new Error('API Failure'));

        const originalInfo = console.error;
        console.error = vi.fn(); // Suppress error logging

        const result = await translateAction('Hello');
        expect(result).toBe('Hello');

        console.error = originalInfo;
    });
});

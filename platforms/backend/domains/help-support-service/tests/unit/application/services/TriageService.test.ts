import { describe, it, expect, beforeEach } from '@jest/globals';
import { TriageServiceImpl } from '../../../../src/application/services/TriageServiceImpl';
import { TriageService } from '../../../../src/application/services/TriageService';

describe('TriageService', () => {
  let triageService: TriageService;

  beforeEach(() => {
    triageService = new TriageServiceImpl();
  });

  describe('triageContent', () => {
    it('should triage content and return appropriate results', async () => {
      const content = 'I need help with my account login';
      const result = await triageService.triageContent(content);

      expect(result).toHaveProperty('intent');
      expect(result).toHaveProperty('confidence');
      expect(result).toHaveProperty('suggestedActions');
      expect(typeof result.intent).toBe('string');
      expect(typeof result.confidence).toBe('number');
      expect(Array.isArray(result.suggestedActions)).toBe(true);
    });

    it('should handle different types of content', async () => {
      const contents = [
        'How do I reset my password?',
        'I want to cancel my subscription',
        'The app is crashing on startup',
        'Billing inquiry about my recent charge'
      ];

      for (const content of contents) {
        const result = await triageService.triageContent(content);
        expect(result.intent).toBeDefined();
        expect(result.confidence).toBeGreaterThanOrEqual(0);
        expect(result.confidence).toBeLessThanOrEqual(1);
        expect(Array.isArray(result.suggestedActions)).toBe(true);
      }
    });

    it('should return appropriate confidence levels', async () => {
      const content = 'Clear account login issue';
      const result = await triageService.triageContent(content);

      expect(result.confidence).toBeGreaterThanOrEqual(0);
      expect(result.confidence).toBeLessThanOrEqual(1);
    });
  });
});
const { jest } = require('@jest/globals');
const FeedProcessor = require('../../lib/feedProcessor');
const { mockRSSResponse, mockOldArticle, mockIrrelevantArticle } = require('../mocks/mockFeeds');

describe('FeedProcessor', () => {
  let feedProcessor;

  beforeEach(() => {
    feedProcessor = new FeedProcessor();
    jest.clearAllMocks();
  });

  describe('isWithinTimeframe', () => {
    test('should return true for recent articles', () => {
      const recentDate = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(); // 2 hours ago
      const result = feedProcessor.isWithinTimeframe(recentDate);
      expect(result).toBe(true);
    });

    test('should return false for old articles', () => {
      const oldDate = new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(); // 26 hours ago
      const result = feedProcessor.isWithinTimeframe(oldDate);
      expect(result).toBe(false);
    });

    test('should handle custom time frame', () => {
      const date = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(); // 2 hours ago
      const oneHour = 60 * 60 * 1000;

      const result = feedProcessor.isWithinTimeframe(date, oneHour);
      expect(result).toBe(false);
    });
  });

  describe('filterByDate', () => {
    test('should filter out old articles', () => {
      const articles = [
        { title: 'Recent', pubDate: new Date().toISOString() },
        { title: 'Old', pubDate: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString() },
        { title: 'Another Recent', pubDate: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() }
      ];

      const result = feedProcessor.filterByDate(articles);

      expect(result).toHaveLength(2);
      expect(result[0].title).toBe('Recent');
      expect(result[1].title).toBe('Another Recent');
    });

    test('should handle articles without pubDate', () => {
      const articles = [
        { title: 'No Date' },
        { title: 'With Date', pubDate: new Date().toISOString() }
      ];

      const result = feedProcessor.filterByDate(articles);

      expect(result).toHaveLength(1);
      expect(result[0].title).toBe('With Date');
    });
  });

  describe('calculateRelevanceScore', () => {
    test('should score AI-related articles highly', () => {
      const aiArticle = {
        title: 'OpenAI Releases New AI Model',
        description: 'Revolutionary artificial intelligence breakthrough in machine learning and deep learning.'
      };

      const score = feedProcessor.calculateRelevanceScore(aiArticle);
      expect(score).toBeGreaterThan(20); // Should get points for multiple AI keywords
    });

    test('should score non-AI articles lowly', () => {
      const nonAiArticle = {
        title: 'Restaurant Opens Downtown',
        description: 'A new Italian restaurant serving pizza and pasta dishes.'
      };

      const score = feedProcessor.calculateRelevanceScore(nonAiArticle);
      expect(score).toBe(0);
    });

    test('should penalize short articles', () => {
      const shortAiArticle = {
        title: 'AI News',
        description: 'Short AI article.' // Less than 200 chars
      };

      const score = feedProcessor.calculateRelevanceScore(shortAiArticle);
      expect(score).toBe(5); // 10 for "AI" minus 5 for short content
    });

    test('should handle case insensitive matching', () => {
      const mixedCaseArticle = {
        title: 'ai and MACHINE LEARNING breakthrough',
        description: 'Deep Learning model shows improvements.'
      };

      const score = feedProcessor.calculateRelevanceScore(mixedCaseArticle);
      expect(score).toBeGreaterThan(20);
    });
  });

  describe('filterByRelevance', () => {
    test('should filter articles by relevance score', () => {
      const articles = [
        {
          title: 'AI Breakthrough',
          description: 'Artificial intelligence and machine learning advances.'
        },
        {
          title: 'Restaurant News',
          description: 'New pizza place opens downtown.'
        },
        {
          title: 'Deep Learning Research',
          description: 'Neural networks show promising results in computer vision tasks.'
        }
      ];

      const result = feedProcessor.filterByRelevance(articles, 10);

      expect(result).toHaveLength(2); // Should filter out restaurant news
      expect(result.every(article => article.relevanceScore >= 10)).toBe(true);
      expect(result[0].title).toBe('AI Breakthrough');
      expect(result[1].title).toBe('Deep Learning Research');
    });
  });

  describe('removeDuplicates', () => {
    test('should remove duplicate articles based on title similarity', () => {
      const articles = [
        { title: 'OpenAI Releases New Model' },
        { title: 'Google Announces AI Update' },
        { title: 'OpenAI Releases New Model Today' }, // Similar to first
        { title: 'Microsoft AI Development' }
      ];

      const result = feedProcessor.removeDuplicates(articles);

      expect(result).toHaveLength(3); // Should remove one duplicate
      expect(result.map(a => a.title)).toContain('OpenAI Releases New Model');
      expect(result.map(a => a.title)).not.toContain('OpenAI Releases New Model Today');
    });

    test('should keep dissimilar articles', () => {
      const articles = [
        { title: 'AI Research Breakthrough' },
        { title: 'Machine Learning Advances' },
        { title: 'Quantum Computing News' }
      ];

      const result = feedProcessor.removeDuplicates(articles);

      expect(result).toHaveLength(3); // Should keep all
    });
  });

  describe('truncateSummary', () => {
    test('should truncate long summaries at word boundary', () => {
      const longText = 'This is a very long summary that exceeds the maximum character limit and should be truncated at a word boundary to maintain readability and proper formatting.';

      const result = feedProcessor.truncateSummary(longText, 100);

      expect(result.length).toBeLessThanOrEqual(104); // 100 + "..."
      expect(result.endsWith('...')).toBe(true);
      expect(result).not.toMatch(/\w\.\.\.$/); // Should not cut words
    });

    test('should keep short summaries unchanged', () => {
      const shortText = 'This is a short summary.';

      const result = feedProcessor.truncateSummary(shortText, 150);

      expect(result).toBe(shortText);
      expect(result.endsWith('...')).toBe(false);
    });

    test('should handle edge case where last space is too far', () => {
      const text = 'A' + 'very'.repeat(30) + 'longwordwithoutspaces';

      const result = feedProcessor.truncateSummary(text, 50);

      expect(result.length).toBe(53); // 50 + "..."
      expect(result.endsWith('...')).toBe(true);
    });
  });

  describe('rankArticles', () => {
    test('should rank articles by date (newest first)', () => {
      const articles = [
        {
          title: 'Old Article',
          pubDate: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
          relevanceScore: 15
        },
        {
          title: 'New Article',
          pubDate: new Date().toISOString(),
          relevanceScore: 10
        },
        {
          title: 'Medium Article',
          pubDate: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
          relevanceScore: 20
        }
      ];

      const result = feedProcessor.rankArticles(articles);

      expect(result[0].title).toBe('New Article');
      expect(result[1].title).toBe('Medium Article');
      expect(result[2].title).toBe('Old Article');
    });

    test('should use relevance score as tiebreaker for same dates', () => {
      const sameDate = new Date().toISOString();
      const articles = [
        { title: 'Low Score', pubDate: sameDate, relevanceScore: 10 },
        { title: 'High Score', pubDate: sameDate, relevanceScore: 20 }
      ];

      const result = feedProcessor.rankArticles(articles);

      expect(result[0].title).toBe('High Score');
      expect(result[1].title).toBe('Low Score');
    });
  });

  describe('processArticles', () => {
    test('should process articles through complete pipeline', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

      const articles = [
        ...mockRSSResponse.items, // Recent AI articles
        mockOldArticle, // Should be filtered by date
        mockIrrelevantArticle // Should be filtered by relevance
      ];

      const result = feedProcessor.processArticles(articles);

      expect(result.length).toBeLessThanOrEqual(10); // Max 10 articles
      expect(result.every(article => article.formattedDate)).toBe(true);
      expect(result.every(article => article.description.length <= 153)).toBe(true); // 150 + "..."

      consoleSpy.mockRestore();
    });
  });

  describe('cache methods', () => {
    test('should return null for cache miss', () => {
      const result = feedProcessor.getCachedResults();
      expect(result).toBeNull();
    });

    test('should store and retrieve cached results', () => {
      const testData = [{ title: 'Test Article' }];

      feedProcessor.setCachedResults(testData);
      const result = feedProcessor.getCachedResults();

      expect(result).toEqual(testData);
    });

    test('should return null for expired cache', () => {
      jest.useFakeTimers();

      const testData = [{ title: 'Test Article' }];
      feedProcessor.setCachedResults(testData);

      // Fast forward past cache expiration
      jest.advanceTimersByTime(31 * 60 * 1000); // 31 minutes

      const result = feedProcessor.getCachedResults();
      expect(result).toBeNull();

      jest.useRealTimers();
    });
  });
});
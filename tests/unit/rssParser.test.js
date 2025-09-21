const { jest } = require('@jest/globals');
const RSSParser = require('../../lib/rssParser');
const { mockRSSResponse, mockErrorFeed, mockEmptyFeed } = require('../mocks/mockFeeds');

// Mock the actual rss-parser module
jest.mock('rss-parser', () => {
  return jest.fn().mockImplementation(() => ({
    parseURL: jest.fn()
  }));
});

describe('RSSParser', () => {
  let rssParser;
  let mockParseURL;

  beforeEach(() => {
    jest.clearAllMocks();
    rssParser = new RSSParser();
    mockParseURL = rssParser.parser.parseURL;
  });

  describe('fetchSingleFeed', () => {
    test('should successfully fetch and parse a valid RSS feed', async () => {
      const feedConfig = {
        name: 'TechCrunch AI',
        url: 'https://techcrunch.com/category/artificial-intelligence/feed/',
        priority: 1
      };

      mockParseURL.mockResolvedValue(mockRSSResponse);

      const result = await rssParser.fetchSingleFeed(feedConfig);

      expect(result).toEqual({
        source: 'TechCrunch AI',
        articles: mockRSSResponse.items,
        success: true,
        priority: 1
      });
      expect(mockParseURL).toHaveBeenCalledWith(feedConfig.url);
    });

    test('should handle network errors gracefully', async () => {
      const feedConfig = {
        name: 'TechCrunch AI',
        url: 'https://techcrunch.com/category/artificial-intelligence/feed/',
        priority: 1
      };

      const networkError = new Error('Network timeout');
      mockParseURL.mockRejectedValue(networkError);

      // Mock console.warn to avoid test output
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

      const result = await rssParser.fetchSingleFeed(feedConfig);

      expect(result).toEqual({
        source: 'TechCrunch AI',
        articles: [],
        success: false,
        error: 'Network timeout',
        priority: 1
      });
      expect(consoleSpy).toHaveBeenCalledWith('Failed to fetch TechCrunch AI: Network timeout');

      consoleSpy.mockRestore();
    });

    test('should handle empty feed responses', async () => {
      const feedConfig = {
        name: 'Empty Feed',
        url: 'https://example.com/empty/feed/',
        priority: 2
      };

      mockParseURL.mockResolvedValue(mockEmptyFeed);

      const result = await rssParser.fetchSingleFeed(feedConfig);

      expect(result).toEqual({
        source: 'Empty Feed',
        articles: [],
        success: true,
        priority: 2
      });
    });
  });

  describe('fetchAllFeeds', () => {
    test('should fetch from all enabled feeds in parallel', async () => {
      // Mock console.log to avoid test output
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

      mockParseURL.mockResolvedValue(mockRSSResponse);

      const results = await rssParser.fetchAllFeeds();

      expect(results).toHaveLength(7); // 7 enabled feeds in config
      expect(results.every(result => result.success)).toBe(true);
      expect(mockParseURL).toHaveBeenCalledTimes(7);

      consoleSpy.mockRestore();
    });

    test('should handle mixed success and failure results', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

      // Mock some feeds to succeed and others to fail
      mockParseURL
        .mockResolvedValueOnce(mockRSSResponse)
        .mockResolvedValueOnce(mockRSSResponse)
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce(mockRSSResponse)
        .mockRejectedValueOnce(new Error('Timeout'))
        .mockResolvedValueOnce(mockRSSResponse)
        .mockResolvedValueOnce(mockRSSResponse);

      const results = await rssParser.fetchAllFeeds();

      const successful = results.filter(r => r.success);
      const failed = results.filter(r => !r.success);

      expect(successful).toHaveLength(5);
      expect(failed).toHaveLength(2);
      expect(consoleWarnSpy).toHaveBeenCalledTimes(1); // Once for warning about failed sources

      consoleSpy.mockRestore();
      consoleWarnSpy.mockRestore();
    });
  });

  describe('normalizeArticle', () => {
    test('should normalize article fields correctly', () => {
      const rawArticle = {
        title: 'Test Article',
        contentSnippet: 'Test description',
        link: 'https://example.com/test',
        pubDate: '2024-09-20T10:00:00Z',
        guid: 'test-guid'
      };

      const result = rssParser.normalizeArticle(rawArticle, 'Test Source');

      expect(result).toEqual({
        title: 'Test Article',
        description: 'Test description',
        link: 'https://example.com/test',
        pubDate: '2024-09-20T10:00:00Z',
        source: 'Test Source',
        guid: 'test-guid'
      });
    });

    test('should handle missing fields with defaults', () => {
      const rawArticle = {};

      const result = rssParser.normalizeArticle(rawArticle, 'Test Source');

      expect(result).toEqual({
        title: 'Untitled',
        description: '',
        link: '',
        pubDate: expect.any(String), // Should be current ISO date
        source: 'Test Source',
        guid: ''
      });
    });

    test('should prefer contentSnippet over description', () => {
      const rawArticle = {
        title: 'Test',
        description: 'HTML description with <tags>',
        contentSnippet: 'Clean text description',
        link: 'https://example.com',
        pubDate: '2024-09-20T10:00:00Z'
      };

      const result = rssParser.normalizeArticle(rawArticle, 'Test Source');

      expect(result.description).toBe('Clean text description');
    });
  });

  describe('extractAllArticles', () => {
    test('should extract and normalize articles from all successful feed results', () => {
      const feedResults = [
        {
          source: 'Feed 1',
          success: true,
          articles: [mockRSSResponse.items[0], mockRSSResponse.items[1]]
        },
        {
          source: 'Feed 2',
          success: false,
          articles: [],
          error: 'Network error'
        },
        {
          source: 'Feed 3',
          success: true,
          articles: [mockRSSResponse.items[2]]
        }
      ];

      const result = rssParser.extractAllArticles(feedResults);

      expect(result).toHaveLength(3); // 2 from Feed 1 + 1 from Feed 3
      expect(result[0].source).toBe('Feed 1');
      expect(result[1].source).toBe('Feed 1');
      expect(result[2].source).toBe('Feed 3');
    });

    test('should handle empty results gracefully', () => {
      const feedResults = [
        {
          source: 'Failed Feed',
          success: false,
          articles: [],
          error: 'All feeds failed'
        }
      ];

      const result = rssParser.extractAllArticles(feedResults);

      expect(result).toHaveLength(0);
    });
  });
});
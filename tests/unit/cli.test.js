const { jest } = require('@jest/globals');
const AINewsCLI = require('../../src/cli');
const { mockRSSResponse } = require('../mocks/mockFeeds');

// Mock the dependencies
jest.mock('../../lib/rssParser');
jest.mock('../../lib/feedProcessor');
jest.mock('chalk', () => ({
  blue: jest.fn(text => text),
  green: jest.fn(text => text),
  yellow: jest.fn(text => text),
  red: jest.fn(text => text),
  white: { bold: jest.fn(text => text) },
  gray: jest.fn(text => text),
  cyan: jest.fn(text => text)
}));

describe('AINewsCLI', () => {
  let cli;
  let mockRSSParser;
  let mockFeedProcessor;
  let consoleSpy;
  let consoleErrorSpy;

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock console methods to avoid test output
    consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    // Mock process.exit
    jest.spyOn(process, 'exit').mockImplementation(() => {});

    cli = new AINewsCLI();
    mockRSSParser = cli.rssParser;
    mockFeedProcessor = cli.feedProcessor;
  });

  afterEach(() => {
    consoleSpy.mockRestore();
    consoleErrorSpy.mockRestore();
    jest.restoreAllMocks();
  });

  describe('constructor', () => {
    test('should initialize with RSS parser and feed processor', () => {
      expect(cli.rssParser).toBeDefined();
      expect(cli.feedProcessor).toBeDefined();
      expect(cli.program).toBeDefined();
    });
  });

  describe('fetchNews', () => {
    test('should use cached results when available', async () => {
      const cachedArticles = [
        {
          title: 'Cached Article',
          description: 'This is cached',
          source: 'Cache Source',
          link: 'https://example.com/cached',
          formattedDate: 'Sep 20, 2024 10:00 AM'
        }
      ];

      mockFeedProcessor.getCachedResults.mockReturnValue(cachedArticles);

      await cli.fetchNews();

      expect(mockFeedProcessor.getCachedResults).toHaveBeenCalled();
      expect(mockRSSParser.fetchAllFeeds).not.toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('📰 AI News Today (1 articles found)'));
    });

    test('should fetch fresh data when cache is empty', async () => {
      const mockFeedResults = [
        {
          source: 'TechCrunch AI',
          articles: mockRSSResponse.items,
          success: true
        }
      ];

      const mockProcessedArticles = [
        {
          title: 'AI Breakthrough',
          description: 'Amazing AI news...',
          source: 'TechCrunch AI',
          link: 'https://techcrunch.com/ai-news',
          formattedDate: 'Sep 20, 2024 10:00 AM'
        }
      ];

      mockFeedProcessor.getCachedResults.mockReturnValue(null);
      mockRSSParser.fetchAllFeeds.mockResolvedValue(mockFeedResults);
      mockRSSParser.extractAllArticles.mockReturnValue(mockRSSResponse.items);
      mockFeedProcessor.processArticles.mockReturnValue(mockProcessedArticles);

      await cli.fetchNews();

      expect(mockRSSParser.fetchAllFeeds).toHaveBeenCalled();
      expect(mockRSSParser.extractAllArticles).toHaveBeenCalledWith(mockFeedResults);
      expect(mockFeedProcessor.processArticles).toHaveBeenCalledWith(mockRSSResponse.items);
      expect(mockFeedProcessor.setCachedResults).toHaveBeenCalledWith(mockProcessedArticles);
    });

    test('should handle errors gracefully', async () => {
      const error = new Error('Network failure');

      mockFeedProcessor.getCachedResults.mockReturnValue(null);
      mockRSSParser.fetchAllFeeds.mockRejectedValue(error);

      await cli.fetchNews();

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('❌ Error fetching news:'),
        'Network failure'
      );
      expect(process.exit).toHaveBeenCalledWith(1);
    });
  });

  describe('displayResults', () => {
    test('should display articles with proper formatting', () => {
      const articles = [
        {
          title: 'OpenAI GPT-5 Release',
          description: 'Revolutionary new language model...',
          source: 'TechCrunch AI',
          link: 'https://techcrunch.com/gpt5',
          formattedDate: 'Sep 20, 2024 10:30 AM'
        },
        {
          title: 'Google Gemini Update',
          description: 'Enhanced multimodal capabilities...',
          source: 'VentureBeat',
          link: 'https://venturebeat.com/gemini',
          formattedDate: 'Sep 20, 2024 9:15 AM'
        }
      ];

      cli.displayResults(articles);

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('📰 AI News Today (2 articles found)'));
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('1. [OpenAI GPT-5 Release]'));
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('2. [Google Gemini Update]'));
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Source: TechCrunch AI'));
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Published: Sep 20, 2024 10:30 AM'));
    });

    test('should display message when no articles found', () => {
      cli.displayResults([]);

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('⚠️  No AI news found for today'));
    });

    test('should display footer with source count and timestamp', () => {
      const articles = [
        {
          title: 'Article 1',
          description: 'Description 1',
          source: 'Source A',
          link: 'https://example.com/1',
          formattedDate: 'Sep 20, 2024 10:00 AM'
        },
        {
          title: 'Article 2',
          description: 'Description 2',
          source: 'Source B',
          link: 'https://example.com/2',
          formattedDate: 'Sep 20, 2024 9:00 AM'
        },
        {
          title: 'Article 3',
          description: 'Description 3',
          source: 'Source A', // Duplicate source
          link: 'https://example.com/3',
          formattedDate: 'Sep 20, 2024 8:00 AM'
        }
      ];

      cli.displayResults(articles);

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Fetched from 2 sources')); // Unique sources
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Last updated:'));
    });
  });

  describe('command setup', () => {
    test('should have correct program configuration', () => {
      expect(cli.program.name()).toBe('ainews');
      expect(cli.program.version()).toBe('1.0.0');
    });

    test('should handle fetch command', () => {
      const fetchCommand = cli.program.commands.find(cmd => cmd.name() === 'fetch');
      expect(fetchCommand).toBeDefined();
      expect(fetchCommand.alias()).toBe('f');
    });
  });

  describe('error scenarios', () => {
    test('should handle RSS parser errors', async () => {
      mockFeedProcessor.getCachedResults.mockReturnValue(null);
      mockRSSParser.fetchAllFeeds.mockRejectedValue(new Error('RSS parsing failed'));

      await cli.fetchNews();

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('❌ Error fetching news:'),
        'RSS parsing failed'
      );
    });

    test('should handle feed processor errors', async () => {
      mockFeedProcessor.getCachedResults.mockReturnValue(null);
      mockRSSParser.fetchAllFeeds.mockResolvedValue([]);
      mockRSSParser.extractAllArticles.mockReturnValue([]);
      mockFeedProcessor.processArticles.mockImplementation(() => {
        throw new Error('Processing failed');
      });

      await cli.fetchNews();

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('❌ Error fetching news:'),
        'Processing failed'
      );
    });
  });

  describe('performance tracking', () => {
    test('should track and display fetch time', async () => {
      mockFeedProcessor.getCachedResults.mockReturnValue(null);
      mockRSSParser.fetchAllFeeds.mockResolvedValue([]);
      mockRSSParser.extractAllArticles.mockReturnValue([]);
      mockFeedProcessor.processArticles.mockReturnValue([]);

      // Mock a delay to test timing
      mockRSSParser.fetchAllFeeds.mockImplementation(() =>
        new Promise(resolve => setTimeout(() => resolve([]), 100))
      );

      await cli.fetchNews();

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringMatching(/Completed in \d+\.\d+s/));
    });
  });
});
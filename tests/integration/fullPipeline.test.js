const { jest } = require('@jest/globals');
const nock = require('nock');
const RSSParser = require('../../lib/rssParser');
const FeedProcessor = require('../../lib/feedProcessor');
const AINewsCLI = require('../../src/cli');

describe('Full Pipeline Integration Tests', () => {
  let rssParser;
  let feedProcessor;
  let cli;

  beforeEach(() => {
    jest.clearAllMocks();
    rssParser = new RSSParser();
    feedProcessor = new FeedProcessor();
    cli = new AINewsCLI();

    // Mock console methods to avoid test output
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    nock.cleanAll();
    jest.restoreAllMocks();
  });

  describe('RSS to Processed Articles Pipeline', () => {
    test('should process full pipeline from RSS feeds to final articles', async () => {
      // Mock RSS feed responses
      const mockRSSXML = `<?xml version="1.0" encoding="UTF-8"?>
        <rss version="2.0">
          <channel>
            <title>AI News Feed</title>
            <description>Latest AI news</description>
            <item>
              <title>OpenAI Releases GPT-5 with Enhanced AI Capabilities</title>
              <description>Revolutionary artificial intelligence breakthrough in machine learning and deep learning research shows promising results.</description>
              <link>https://example.com/gpt5-release</link>
              <pubDate>${new Date().toUTCString()}</pubDate>
              <guid>gpt5-release-2024</guid>
            </item>
            <item>
              <title>Google Announces Gemini Pro AI Model Update</title>
              <description>Major update to Gemini Pro brings enhanced multimodal artificial intelligence capabilities and improved natural language processing.</description>
              <link>https://example.com/gemini-update</link>
              <pubDate>${new Date(Date.now() - 2 * 60 * 60 * 1000).toUTCString()}</pubDate>
              <guid>gemini-update-2024</guid>
            </item>
            <item>
              <title>Restaurant Opens Downtown</title>
              <description>A new Italian restaurant opened downtown serving authentic pasta dishes.</description>
              <link>https://example.com/restaurant</link>
              <pubDate>${new Date().toUTCString()}</pubDate>
              <guid>restaurant-2024</guid>
            </item>
            <item>
              <title>Old AI News from Yesterday</title>
              <description>This AI news is from yesterday and should be filtered out.</description>
              <link>https://example.com/old-news</link>
              <pubDate>${new Date(Date.now() - 26 * 60 * 60 * 1000).toUTCString()}</pubDate>
              <guid>old-ai-news</guid>
            </item>
          </channel>
        </rss>`;

      // Mock HTTP requests for RSS feeds
      nock('https://techcrunch.com')
        .get('/category/artificial-intelligence/feed/')
        .reply(200, mockRSSXML, { 'Content-Type': 'application/rss+xml' });

      nock('https://www.technologyreview.com')
        .get('/feed/')
        .reply(200, mockRSSXML, { 'Content-Type': 'application/rss+xml' });

      nock('https://venturebeat.com')
        .get('/ai/feed/')
        .reply(200, mockRSSXML, { 'Content-Type': 'application/rss+xml' });

      nock('https://arstechnica.com')
        .get('/ai/feed/')
        .reply(200, mockRSSXML, { 'Content-Type': 'application/rss+xml' });

      nock('https://spectrum.ieee.org')
        .get('/rss/')
        .reply(200, mockRSSXML, { 'Content-Type': 'application/rss+xml' });

      nock('https://www.wired.com')
        .get('/feed/category/artificial-intelligence/latest/rss')
        .reply(200, mockRSSXML, { 'Content-Type': 'application/rss+xml' });

      nock('https://artificialintelligence-news.com')
        .get('/feed/')
        .reply(200, mockRSSXML, { 'Content-Type': 'application/rss+xml' });

      // Execute the full pipeline
      const feedResults = await rssParser.fetchAllFeeds();
      const allArticles = rssParser.extractAllArticles(feedResults);
      const processedArticles = feedProcessor.processArticles(allArticles);

      // Verify results
      expect(feedResults).toHaveLength(7); // 7 enabled feeds
      expect(feedResults.every(result => result.success)).toBe(true);

      expect(allArticles.length).toBeGreaterThan(0);
      expect(processedArticles.length).toBeGreaterThan(0);
      expect(processedArticles.length).toBeLessThanOrEqual(10);

      // Check that AI-relevant articles are included
      const aiArticles = processedArticles.filter(article =>
        article.title.toLowerCase().includes('ai') ||
        article.title.toLowerCase().includes('gpt') ||
        article.title.toLowerCase().includes('gemini')
      );
      expect(aiArticles.length).toBeGreaterThan(0);

      // Check that non-AI articles are filtered out
      const restaurantArticles = processedArticles.filter(article =>
        article.title.toLowerCase().includes('restaurant')
      );
      expect(restaurantArticles.length).toBe(0);

      // Check that old articles are filtered out
      const oldArticles = processedArticles.filter(article =>
        article.title.toLowerCase().includes('yesterday')
      );
      expect(oldArticles.length).toBe(0);

      // Verify article structure
      processedArticles.forEach(article => {
        expect(article).toHaveProperty('title');
        expect(article).toHaveProperty('description');
        expect(article).toHaveProperty('source');
        expect(article).toHaveProperty('link');
        expect(article).toHaveProperty('formattedDate');
        expect(article.description.length).toBeLessThanOrEqual(153); // 150 + "..."
      });
    });
  });

  describe('Error Handling Integration', () => {
    test('should handle mixed success and failure feeds gracefully', async () => {
      const mockRSSXML = `<?xml version="1.0" encoding="UTF-8"?>
        <rss version="2.0">
          <channel>
            <title>AI News</title>
            <item>
              <title>Working AI News Article</title>
              <description>This article comes from a working feed with artificial intelligence content.</description>
              <link>https://example.com/working</link>
              <pubDate>${new Date().toUTCString()}</pubDate>
            </item>
          </channel>
        </rss>`;

      // Mock some feeds to succeed
      nock('https://techcrunch.com')
        .get('/category/artificial-intelligence/feed/')
        .reply(200, mockRSSXML);

      nock('https://www.technologyreview.com')
        .get('/feed/')
        .reply(200, mockRSSXML);

      // Mock some feeds to fail
      nock('https://venturebeat.com')
        .get('/ai/feed/')
        .reply(500, 'Internal Server Error');

      nock('https://arstechnica.com')
        .get('/ai/feed/')
        .replyWithError('Network timeout');

      // Mock remaining feeds
      nock('https://spectrum.ieee.org')
        .get('/rss/')
        .reply(200, mockRSSXML);

      nock('https://www.wired.com')
        .get('/feed/category/artificial-intelligence/latest/rss')
        .reply(200, mockRSSXML);

      nock('https://artificialintelligence-news.com')
        .get('/feed/')
        .reply(200, mockRSSXML);

      const feedResults = await rssParser.fetchAllFeeds();
      const allArticles = rssParser.extractAllArticles(feedResults);
      const processedArticles = feedProcessor.processArticles(allArticles);

      // Should have both successful and failed results
      const successful = feedResults.filter(r => r.success);
      const failed = feedResults.filter(r => !r.success);

      expect(successful.length).toBeGreaterThan(0);
      expect(failed.length).toBeGreaterThan(0);
      expect(processedArticles.length).toBeGreaterThan(0);
    });
  });

  describe('CLI Integration', () => {
    test('should complete full CLI workflow', async () => {
      const mockRSSXML = `<?xml version="1.0" encoding="UTF-8"?>
        <rss version="2.0">
          <channel>
            <title>AI News</title>
            <item>
              <title>CLI Test AI Article</title>
              <description>This is a test article for CLI integration testing with artificial intelligence content.</description>
              <link>https://example.com/cli-test</link>
              <pubDate>${new Date().toUTCString()}</pubDate>
            </item>
          </channel>
        </rss>`;

      // Mock all RSS feeds
      nock('https://techcrunch.com')
        .get('/category/artificial-intelligence/feed/')
        .reply(200, mockRSSXML);

      nock('https://www.technologyreview.com')
        .get('/feed/')
        .reply(200, mockRSSXML);

      nock('https://venturebeat.com')
        .get('/ai/feed/')
        .reply(200, mockRSSXML);

      nock('https://arstechnica.com')
        .get('/ai/feed/')
        .reply(200, mockRSSXML);

      nock('https://spectrum.ieee.org')
        .get('/rss/')
        .reply(200, mockRSSXML);

      nock('https://www.wired.com')
        .get('/feed/category/artificial-intelligence/latest/rss')
        .reply(200, mockRSSXML);

      nock('https://artificialintelligence-news.com')
        .get('/feed/')
        .reply(200, mockRSSXML);

      // Execute CLI fetchNews
      await cli.fetchNews();

      // Verify that console.log was called (indicating successful execution)
      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining('📰 Fetching AI News...')
      );
      expect(console.log).toHaveBeenCalledWith(
        expect.stringMatching(/Completed in \d+\.\d+s/)
      );
    });
  });

  describe('Cache Integration', () => {
    test('should use cache on subsequent requests', async () => {
      const mockArticles = [
        {
          title: 'Cached AI Article',
          description: 'This article should come from cache',
          source: 'Cache Source',
          link: 'https://example.com/cached',
          formattedDate: 'Sep 20, 2024 10:00 AM'
        }
      ];

      // Set up cache
      feedProcessor.setCachedResults(mockArticles);

      // First request should use cache
      await cli.fetchNews();

      // Verify cache was used (no HTTP requests should be made)
      expect(nock.pendingMocks()).toHaveLength(0);
      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining('📰 AI News Today (1 articles found)')
      );
    });
  });

  describe('Performance Integration', () => {
    test('should complete within reasonable time limits', async () => {
      const mockRSSXML = `<?xml version="1.0" encoding="UTF-8"?>
        <rss version="2.0">
          <channel>
            <title>Performance Test</title>
            <item>
              <title>Performance Test AI Article</title>
              <description>Testing performance with artificial intelligence content processing.</description>
              <link>https://example.com/perf-test</link>
              <pubDate>${new Date().toUTCString()}</pubDate>
            </item>
          </channel>
        </rss>`;

      // Mock all feeds with slight delays
      const feeds = [
        'https://techcrunch.com/category/artificial-intelligence/feed/',
        'https://www.technologyreview.com/feed/',
        'https://venturebeat.com/ai/feed/',
        'https://arstechnica.com/ai/feed/',
        'https://spectrum.ieee.org/rss/',
        'https://www.wired.com/feed/category/artificial-intelligence/latest/rss',
        'https://artificialintelligence-news.com/feed/'
      ];

      feeds.forEach(feedUrl => {
        nock(feedUrl.split('/')[0] + '//' + feedUrl.split('/')[2])
          .get('/' + feedUrl.split('/').slice(3).join('/'))
          .delay(100) // 100ms delay per feed
          .reply(200, mockRSSXML);
      });

      const startTime = Date.now();

      const feedResults = await rssParser.fetchAllFeeds();
      const allArticles = rssParser.extractAllArticles(feedResults);
      const processedArticles = feedProcessor.processArticles(allArticles);

      const endTime = Date.now();
      const totalTime = endTime - startTime;

      // Should complete in reasonable time (less than 5 seconds as per spec)
      expect(totalTime).toBeLessThan(5000);
      expect(processedArticles.length).toBeGreaterThan(0);
    });
  });
});
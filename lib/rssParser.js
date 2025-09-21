const Parser = require('rss-parser');
const { RSS_FEEDS, FEED_CONFIG } = require('../config/feeds');

class RSSParser {
  constructor() {
    this.parser = new Parser({
      timeout: FEED_CONFIG.timeout,
      xml2js: {
        emptyTag: '--EMPTY--'
      }
    });
  }

  async fetchSingleFeed(feedConfig) {
    try {
      const feed = await this.parser.parseURL(feedConfig.url);
      return {
        source: feedConfig.name,
        articles: feed.items || [],
        success: true,
        priority: feedConfig.priority
      };
    } catch (error) {
      console.warn(`Failed to fetch ${feedConfig.name}: ${error.message}`);
      return {
        source: feedConfig.name,
        articles: [],
        success: false,
        error: error.message,
        priority: feedConfig.priority
      };
    }
  }

  async fetchAllFeeds() {
    const enabledFeeds = RSS_FEEDS.filter(feed => feed.enabled);

    console.log(`Fetching from ${enabledFeeds.length} RSS sources...`);

    const feedPromises = enabledFeeds.map(feedConfig =>
      this.fetchSingleFeed(feedConfig)
    );

    const results = await Promise.all(feedPromises);

    const successful = results.filter(result => result.success);
    const failed = results.filter(result => !result.success);

    if (failed.length > 0) {
      console.warn(`Failed to fetch from ${failed.length} sources: ${failed.map(f => f.source).join(', ')}`);
    }

    console.log(`Successfully fetched from ${successful.length} sources`);

    return results;
  }

  normalizeArticle(article, source) {
    return {
      title: article.title || 'Untitled',
      description: article.contentSnippet || article.description || article.summary || '',
      link: article.link || '',
      pubDate: article.pubDate || article.isoDate || new Date().toISOString(),
      source: source,
      guid: article.guid || article.link || ''
    };
  }

  extractAllArticles(feedResults) {
    const allArticles = [];

    feedResults.forEach(result => {
      if (result.success && result.articles) {
        result.articles.forEach(article => {
          const normalizedArticle = this.normalizeArticle(article, result.source);
          allArticles.push(normalizedArticle);
        });
      }
    });

    return allArticles;
  }
}

module.exports = RSSParser;
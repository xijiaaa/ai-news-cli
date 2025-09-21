const moment = require('moment');
const stringSimilarity = require('string-similarity');
const { AI_KEYWORDS, FEED_CONFIG } = require('../config/feeds');

class FeedProcessor {
  constructor() {
    this.cache = new Map();
  }

  isWithinTimeframe(pubDate, maxAgeMs = FEED_CONFIG.maxAge) {
    const articleDate = moment(pubDate);
    const cutoffDate = moment().subtract(maxAgeMs, 'milliseconds');
    return articleDate.isAfter(cutoffDate);
  }

  filterByDate(articles) {
    return articles.filter(article => {
      if (!article.pubDate) return false;
      return this.isWithinTimeframe(article.pubDate);
    });
  }

  calculateRelevanceScore(article) {
    const text = (article.title + ' ' + article.description).toLowerCase();
    let score = 0;

    AI_KEYWORDS.primary.forEach(keyword => {
      if (text.includes(keyword.toLowerCase())) {
        score += 10;
      }
    });

    AI_KEYWORDS.secondary.forEach(keyword => {
      if (text.includes(keyword.toLowerCase())) {
        score += 5;
      }
    });

    if (article.description.length < FEED_CONFIG.minArticleLength) {
      score -= 5;
    }

    return score;
  }

  filterByRelevance(articles, minScore = 3) {
    const scoredArticles = articles.map(article => ({
      ...article,
      relevanceScore: this.calculateRelevanceScore(article)
    }));

    // Debug: Show sample articles and their scores
    if (scoredArticles.length > 0) {
      console.log(`\nSample articles and scores:`);
      scoredArticles.slice(0, 3).forEach(article => {
        console.log(`  "${article.title.substring(0, 50)}..." - Score: ${article.relevanceScore}`);
      });
    }

    const filteredArticles = scoredArticles.filter(article => article.relevanceScore >= minScore);

    if (filteredArticles.length === 0 && scoredArticles.length > 0) {
      console.log(`\nNo articles passed relevance filter (min score: ${minScore})`);
      const highestScore = Math.max(...scoredArticles.map(a => a.relevanceScore));
      console.log(`Highest score found: ${highestScore}`);
    }

    return filteredArticles;
  }

  removeDuplicates(articles) {
    const unique = [];
    const threshold = FEED_CONFIG.duplicateSimilarityThreshold;

    articles.forEach(article => {
      const isDuplicate = unique.some(existing => {
        const similarity = stringSimilarity.compareTwoStrings(
          article.title.toLowerCase(),
          existing.title.toLowerCase()
        );
        return similarity > threshold;
      });

      if (!isDuplicate) {
        unique.push(article);
      }
    });

    return unique;
  }

  truncateSummary(text, maxLength = FEED_CONFIG.summaryLength) {
    if (text.length <= maxLength) return text;

    const truncated = text.substring(0, maxLength);
    const lastSpace = truncated.lastIndexOf(' ');

    if (lastSpace > maxLength * 0.8) {
      return truncated.substring(0, lastSpace) + '...';
    }

    return truncated + '...';
  }

  rankArticles(articles) {
    return articles.sort((a, b) => {
      const dateA = moment(a.pubDate);
      const dateB = moment(b.pubDate);

      if (dateA.isAfter(dateB)) return -1;
      if (dateB.isAfter(dateA)) return 1;

      return (b.relevanceScore || 0) - (a.relevanceScore || 0);
    });
  }

  processArticles(articles) {
    console.log(`Processing ${articles.length} total articles...`);

    const recentArticles = this.filterByDate(articles);
    console.log(`${recentArticles.length} articles from last 24 hours`);

    const relevantArticles = this.filterByRelevance(recentArticles);
    console.log(`${relevantArticles.length} AI-relevant articles`);

    const uniqueArticles = this.removeDuplicates(relevantArticles);
    console.log(`${uniqueArticles.length} unique articles after deduplication`);

    const rankedArticles = this.rankArticles(uniqueArticles);

    const processedArticles = rankedArticles.map(article => ({
      ...article,
      description: this.truncateSummary(article.description),
      formattedDate: moment(article.pubDate).format('MMM DD, YYYY h:mm A')
    }));

    return processedArticles.slice(0, FEED_CONFIG.maxArticles);
  }

  getCacheKey() {
    return `ainews_cache_${moment().format('YYYY-MM-DD-HH')}`;
  }

  getCachedResults() {
    const cacheKey = this.getCacheKey();
    const cached = this.cache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < FEED_CONFIG.cacheTime) {
      console.log('Using cached results');
      return cached.data;
    }

    return null;
  }

  setCachedResults(data) {
    const cacheKey = this.getCacheKey();
    this.cache.clear();
    this.cache.set(cacheKey, {
      data,
      timestamp: Date.now()
    });
  }
}

module.exports = FeedProcessor;
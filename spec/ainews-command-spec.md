# AINews Command Specification

## Overview
The `/ainews` command is a CLI tool that fetches and displays the latest AI industry news articles from trusted sources. It provides users with a curated list of 10 current AI news articles, each with a summary, source information, and publication timestamp.

## Command Interface

### Basic Usage
```bash
/ainews
```

### Expected Execution Time
- Target: Under 5 seconds
- Timeout: 30 seconds maximum

## Output Format

### Success Output
```
📰 AI News Today (10 articles found)

1. [OpenAI Releases GPT-5 with Enhanced Reasoning Capabilities]
   Summary: Revolutionary new language model demonstrates significant improvements in logical reasoning and mathematical problem-solving...
   Source: TechCrunch | https://techcrunch.com/2024/09/20/openai-gpt5-release
   Published: Sep 20, 2024 10:30 AM

2. [Google's Gemini Pro Gets Major Multimodal Update]
   Summary: Latest update brings enhanced image understanding and video analysis capabilities to Google's flagship AI model...
   Source: VentureBeat | https://venturebeat.com/2024/09/20/google-gemini-pro-update
   Published: Sep 20, 2024 9:15 AM

3. [Anthropic Raises $4B Series C Led by Amazon]
   Summary: AI safety-focused company secures massive funding round to accelerate research and compete with OpenAI...
   Source: MIT Technology Review | https://technologyreview.com/2024/09/20/anthropic-funding
   Published: Sep 20, 2024 8:45 AM

[... continues for 10 articles total]

---
Fetched from 8 sources • Last updated: Sep 20, 2024 2:15 PM
📄 Output saved to: output/ainews-2024-09-20-1415.md
```

### Error Output Examples
```bash
# No articles found
⚠️  No AI news found for today. Try again later.

# Network connectivity issues
❌ Unable to fetch news. Please check your internet connection.

# Partial results
📰 AI News Today (3 articles found - some sources unavailable)
[... shows available articles]
```

## Functional Requirements

### Core Features
1. **Article Retrieval**: Fetch exactly 10 AI-related news articles
2. **Date Filtering**: Only articles published within the last 48 hours
3. **Content Display**: Show title, summary, source, and publication time
4. **Source Attribution**: Include publisher name and direct article URL
5. **Markdown Export**: Automatically save results to timestamped markdown file in `/output` folder

### Content Requirements
- **Title**: Original article headline (no modification)
- **Summary**:
  - Maximum 150 characters
  - Truncate with "..." if longer
  - Preserve sentence structure when possible
- **Source**: Publisher name + full article URL
- **Publication Time**: Format as "MMM DD, YYYY HH:MM AM/PM"

### Quality Filters
1. **Relevance**: Articles must contain AI-related keywords:
   - Primary: "artificial intelligence", "AI", "machine learning", "ML"
   - Secondary: "neural networks", "deep learning", "LLM", "ChatGPT", "GPT", "generative AI"
2. **Language**: English articles only
3. **Content Length**: Minimum 200 characters article length
4. **Deduplication**: Remove articles with >80% title similarity
5. **Recency**: Published within last 48 hours
6. **Relevance Threshold**: Minimum score of 3 points based on keyword matching

## Data Sources

### Primary RSS Feeds (Processed via `rss-parser`)
1. **TechCrunch AI**: `https://techcrunch.com/category/artificial-intelligence/feed/`
2. **MIT Technology Review**: `https://www.technologyreview.com/feed/`
3. **VentureBeat AI**: `https://venturebeat.com/ai/feed/`
4. **Ars Technica AI**: `https://arstechnica.com/ai/feed/`
5. **The Information**: `https://www.theinformation.com/feed` (if available)
6. **IEEE Spectrum AI**: `https://spectrum.ieee.org/rss/`
7. **Wired AI**: `https://www.wired.com/feed/category/artificial-intelligence/latest/rss`
8. **AI News**: `https://artificialintelligence-news.com/feed/`

#### RSS Parser Configuration
- **Parser Library**: `rss-parser` v3.13.0+
- **Timeout**: 10 seconds per feed
- **Concurrent Requests**: All feeds fetched in parallel
- **Error Handling**: Individual feed failures don't block others
- **Supported Formats**: RSS 2.0, RSS 1.0, Atom 1.0
- **Encoding**: Automatic UTF-8 handling

### Fallback Sources
- Google News API (AI-related queries)
- Hacker News API (AI-tagged stories)
- Reddit r/MachineLearning RSS

## Technical Requirements

### Technology Stack
- **Runtime**: Node.js (v16+ required)
- **Package Manager**: npm
- **Installation**: Global CLI package
- **RSS Aggregation**: `rss-parser` library for Node.js

### Dependencies
```json
{
  "rss-parser": "^3.13.0",
  "commander": "^11.0.0",
  "chalk": "^5.3.0",
  "moment": "^2.29.4",
  "axios": "^1.5.0",
  "string-similarity": "^4.0.4"
}
```

### Performance Requirements
- **Response Time**: < 5 seconds for normal operation
- **Timeout**: 30 seconds maximum before error
- **Caching**: 30-minute cache to avoid redundant requests
- **Rate Limiting**: Respect RSS feed rate limits (max 1 req/min per source)
- **File Output**: Automatic markdown file generation with timestamp naming

### RSS Feed Processing Architecture

#### Core Implementation with `rss-parser`
```javascript
const Parser = require('rss-parser');
const parser = new Parser({
  timeout: 10000,
  xml2js: {
    emptyTag: '--EMPTY--'
  }
});

// RSS feed configuration
const RSS_FEEDS = [
  {
    name: 'TechCrunch AI',
    url: 'https://techcrunch.com/category/artificial-intelligence/feed/',
    priority: 1
  },
  {
    name: 'MIT Technology Review',
    url: 'https://www.technologyreview.com/feed/',
    priority: 1
  },
  // ... additional feeds
];

// Parallel feed processing
async function fetchAllFeeds() {
  const feedPromises = RSS_FEEDS.map(async (feedConfig) => {
    try {
      const feed = await parser.parseURL(feedConfig.url);
      return {
        source: feedConfig.name,
        articles: feed.items,
        success: true
      };
    } catch (error) {
      console.warn(`Failed to fetch ${feedConfig.name}: ${error.message}`);
      return {
        source: feedConfig.name,
        articles: [],
        success: false,
        error: error.message
      };
    }
  });

  return Promise.all(feedPromises);
}
```

#### Feed Processing Workflow
1. **Parallel Fetching**: All RSS feeds fetched simultaneously using `Promise.all()`
2. **Individual Timeouts**: Each feed request times out after 10 seconds
3. **Error Isolation**: Failed feeds don't block successful ones
4. **Data Normalization**: Extract title, description, link, pubDate from each feed
5. **Date Filtering**: Filter articles to last 24 hours using `moment.js`
6. **Deduplication**: Compare article titles using `string-similarity`
7. **Ranking**: Sort by publication date (newest first)
8. **Selection**: Return top 10 articles

### Error Handling
1. **Network Failures**: Graceful degradation with available sources
2. **Invalid RSS**: Skip problematic feeds using `rss-parser` error handling
3. **Parsing Errors**: `rss-parser` handles malformed XML automatically
4. **Timeout Handling**: Individual feed timeouts prevent hanging
5. **No Results**: Clear user messaging with suggestions

## Installation & Configuration

### Installation
```bash
npm install -g ainews
```

### Global Configuration (Optional)
Location: `~/.ainews/config.json`
```json
{
  "sources": {
    "enabled": ["techcrunch", "mit-tech", "venturebeat"],
    "disabled": ["reddit", "hackernews"]
  },
  "filters": {
    "maxAge": 24,
    "minLength": 200,
    "keywords": ["AI", "artificial intelligence", "machine learning"]
  },
  "output": {
    "maxArticles": 10,
    "summaryLength": 150,
    "colorOutput": true
  }
}
```

## Success Criteria
1. ✅ Consistently returns 10 relevant AI news articles
2. ✅ All articles published within last 48 hours
3. ✅ Response time under 5 seconds in normal conditions
4. ✅ Proper error handling for network/parsing issues
5. ✅ Clean, readable output format
6. ✅ Successful deduplication of similar articles
7. ✅ Working installation as global npm package
8. ✅ Automatic markdown file output with timestamps

## Future Enhancements (Out of Scope)
- Custom source configuration via CLI flags
- Different output formats (JSON, plain text)
- Article categorization (funding, research, products)
- Sentiment analysis of news content
- Integration with news aggregation services
- Bookmark/save functionality
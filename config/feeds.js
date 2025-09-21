const RSS_FEEDS = [
  {
    name: 'TechCrunch AI',
    url: 'https://techcrunch.com/category/artificial-intelligence/feed/',
    priority: 1,
    enabled: true
  },
  {
    name: 'MIT Technology Review',
    url: 'https://www.technologyreview.com/feed/',
    priority: 1,
    enabled: true
  },
  {
    name: 'VentureBeat AI',
    url: 'https://venturebeat.com/feed/',
    priority: 1,
    enabled: true
  },
  {
    name: 'Ars Technica AI',
    url: 'https://arstechnica.com/ai/feed/',
    priority: 2,
    enabled: true
  },
  {
    name: 'The Information',
    url: 'https://www.theinformation.com/feed',
    priority: 2,
    enabled: false // May require subscription
  },
  {
    name: 'IEEE Spectrum AI',
    url: 'https://spectrum.ieee.org/rss/',
    priority: 2,
    enabled: true
  },
  {
    name: 'Wired AI',
    url: 'https://www.wired.com/feed/tag/artificial-intelligence/latest/rss',
    priority: 2,
    enabled: true
  },
  {
    name: 'AI News',
    url: 'https://artificialintelligence-news.com/feed/',
    priority: 1,
    enabled: true
  }
];

const AI_KEYWORDS = {
  primary: [
    'artificial intelligence',
    'AI',
    'machine learning',
    'ML',
    'deep learning',
    'neural network',
    'LLM',
    'large language model',
    'generative AI',
    'GPT',
    'ChatGPT',
    'OpenAI',
    'Google AI',
    'Anthropic',
    'Claude',
    'Gemini',
    'transformer',
    'nvidia',
    'meta ai',
    'microsoft ai',
    'bard',
    'llama',
    'stable diffusion',
    'midjourney',
    'hugging face'
  ],
  secondary: [
    'automation',
    'computer vision',
    'natural language processing',
    'NLP',
    'robotics',
    'autonomous',
    'algorithm',
    'data science',
    'predictive analytics',
    'voice assistant',
    'recommendation system',
    'facial recognition',
    'speech recognition'
  ]
};

const FEED_CONFIG = {
  timeout: 10000, // 10 seconds per feed
  maxRetries: 2,
  cacheTime: 30 * 60 * 1000, // 30 minutes
  maxArticles: 10,
  summaryLength: 150,
  minArticleLength: 200,
  duplicateSimilarityThreshold: 0.8,
  maxAge: 48 * 60 * 60 * 1000 // 48 hours in milliseconds
};

module.exports = {
  RSS_FEEDS,
  AI_KEYWORDS,
  FEED_CONFIG
};
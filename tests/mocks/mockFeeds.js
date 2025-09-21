const mockRSSResponse = {
  feedUrl: 'https://techcrunch.com/category/artificial-intelligence/feed/',
  title: 'TechCrunch AI',
  description: 'Latest AI news from TechCrunch',
  items: [
    {
      title: 'OpenAI Releases GPT-5 with Enhanced Reasoning Capabilities',
      description: 'Revolutionary new language model demonstrates significant improvements in logical reasoning and mathematical problem-solving across various domains.',
      contentSnippet: 'Revolutionary new language model demonstrates significant improvements in logical reasoning and mathematical problem-solving across various domains.',
      link: 'https://techcrunch.com/2024/09/20/openai-gpt5-release',
      pubDate: new Date().toISOString(),
      guid: 'https://techcrunch.com/2024/09/20/openai-gpt5-release'
    },
    {
      title: 'Google Announces Major Gemini Pro Update',
      description: 'Latest update brings enhanced image understanding and video analysis capabilities to Google\'s flagship AI model with improved multimodal performance.',
      contentSnippet: 'Latest update brings enhanced image understanding and video analysis capabilities to Google\'s flagship AI model with improved multimodal performance.',
      link: 'https://techcrunch.com/2024/09/20/google-gemini-pro-update',
      pubDate: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
      guid: 'https://techcrunch.com/2024/09/20/google-gemini-pro-update'
    },
    {
      title: 'Anthropic Raises $4B Series C Led by Amazon',
      description: 'AI safety-focused company secures massive funding round to accelerate research and compete with OpenAI in the large language model space.',
      contentSnippet: 'AI safety-focused company secures massive funding round to accelerate research and compete with OpenAI in the large language model space.',
      link: 'https://techcrunch.com/2024/09/20/anthropic-funding',
      pubDate: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
      guid: 'https://techcrunch.com/2024/09/20/anthropic-funding'
    },
    {
      title: 'Tesla Unveils New Autopilot Neural Network Architecture',
      description: 'Revolutionary neural network design promises significant improvements in autonomous driving capabilities with better object detection and path planning.',
      contentSnippet: 'Revolutionary neural network design promises significant improvements in autonomous driving capabilities with better object detection and path planning.',
      link: 'https://techcrunch.com/2024/09/20/tesla-autopilot-update',
      pubDate: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
      guid: 'https://techcrunch.com/2024/09/20/tesla-autopilot-update'
    },
    {
      title: 'Meta Introduces Advanced Computer Vision Model',
      description: 'New computer vision model demonstrates state-of-the-art performance in image recognition, object detection, and scene understanding tasks.',
      contentSnippet: 'New computer vision model demonstrates state-of-the-art performance in image recognition, object detection, and scene understanding tasks.',
      link: 'https://techcrunch.com/2024/09/20/meta-computer-vision',
      pubDate: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(), // 8 hours ago
      guid: 'https://techcrunch.com/2024/09/20/meta-computer-vision'
    }
  ]
};

const mockOldArticle = {
  title: 'Old AI News Article',
  description: 'This article is from yesterday and should be filtered out by date filtering.',
  contentSnippet: 'This article is from yesterday and should be filtered out by date filtering.',
  link: 'https://example.com/old-article',
  pubDate: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(), // 26 hours ago
  guid: 'https://example.com/old-article'
};

const mockIrrelevantArticle = {
  title: 'New Restaurant Opens Downtown',
  description: 'A new Italian restaurant opened downtown serving authentic pasta and pizza dishes.',
  contentSnippet: 'A new Italian restaurant opened downtown serving authentic pasta and pizza dishes.',
  link: 'https://example.com/restaurant',
  pubDate: new Date().toISOString(),
  guid: 'https://example.com/restaurant'
};

const mockErrorFeed = {
  error: new Error('Network timeout'),
  success: false
};

const mockEmptyFeed = {
  feedUrl: 'https://example.com/empty/feed/',
  title: 'Empty Feed',
  description: 'A feed with no items',
  items: []
};

module.exports = {
  mockRSSResponse,
  mockOldArticle,
  mockIrrelevantArticle,
  mockErrorFeed,
  mockEmptyFeed
};
# AI News CLI

A command-line tool that fetches and displays the latest AI industry news from trusted sources. Get 10 curated AI news articles with summaries, sources, and publication dates - all delivered in under 5 seconds.

## Features

- 🚀 **Fast**: Results in under 5 seconds
- 📰 **Curated**: 10 most relevant AI articles from trusted sources
- 🎯 **Smart Filtering**: AI relevance scoring and deduplication
- 📝 **Auto-Export**: Saves results to timestamped markdown files
- 🌐 **Multiple Sources**: Aggregates from 8+ premium AI news sources
- ⚡ **Cached**: 30-minute caching to avoid redundant requests

## Quick Start

```bash
# Clone the repository
git clone https://github.com/xijiaaa/ai-news-cli.git
cd ai-news-cli

# Install dependencies
npm install

# Run the tool
./bin/ainews
```

## Sample Output

```
📰 AI News Today (10 articles found)

1. [OpenAI Releases GPT-5 with Enhanced Reasoning Capabilities]
   Summary: Revolutionary new language model demonstrates significant improvements in logical reasoning and mathematical problem-solving...
   Source: TechCrunch AI | https://techcrunch.com/2024/09/20/openai-gpt5-release
   Published: Sep 20, 2024 10:30 AM

2. [Google's Gemini Pro Gets Major Multimodal Update]
   Summary: Latest update brings enhanced image understanding and video analysis capabilities to Google's flagship AI model...
   Source: VentureBeat | https://venturebeat.com/2024/09/20/google-gemini-pro-update
   Published: Sep 20, 2024 9:15 AM

[... 8 more articles]

---
Fetched from 5 sources • Last updated: Sep 20, 2024 2:15 PM
📄 Output saved to: output/ainews-2024-09-20-1415.md
```

## How It Works

1. **Parallel RSS Fetching**: Simultaneously fetches from 8 trusted AI news sources
2. **Smart Filtering**: Filters articles from last 48 hours with AI relevance scoring
3. **Deduplication**: Removes similar articles using string similarity matching
4. **Ranking**: Sorts by publication date and relevance score
5. **Export**: Displays results and saves to timestamped markdown file

## News Sources

- **TechCrunch AI** - Latest AI industry coverage
- **MIT Technology Review** - In-depth AI research and analysis
- **VentureBeat AI** - AI business and startup news
- **Ars Technica AI** - Technical AI developments
- **IEEE Spectrum AI** - AI engineering and research
- **AI News** - Dedicated AI industry publication
- **Wired AI** - AI culture and impact stories
- **The Information** - Premium AI business intelligence

## Configuration

The tool uses intelligent defaults but can be customized:

**Time Window**: Articles from last 48 hours
**Relevance Threshold**: Minimum score of 3 points
**Output Count**: 10 articles maximum
**Summary Length**: 150 characters with smart truncation
**Cache Duration**: 30 minutes

## Project Structure

```
ai-news-cli/
├── bin/
│   └── ainews              # Executable entry point
├── src/
│   └── cli.js              # Main CLI application
├── lib/
│   ├── rssParser.js        # RSS feed processing
│   └── feedProcessor.js    # Article filtering and ranking
├── config/
│   └── feeds.js            # Source configuration and keywords
├── output/                 # Generated markdown files
├── tests/                  # Test suite
└── spec/
    └── ainews-command-spec.md
```

## Development

### Requirements
- Node.js 16+
- npm

### Installation
```bash
git clone https://github.com/xijiaaa/ai-news-cli.git
cd ai-news-cli
npm install
```

### Running Tests
```bash
npm test
```

### Running Locally
```bash
./bin/ainews
```

## Technical Details

### Dependencies
- **rss-parser**: RSS feed parsing and XML handling
- **commander**: CLI argument parsing and commands
- **chalk**: Terminal styling and colors
- **moment**: Date/time manipulation and formatting
- **string-similarity**: Article deduplication logic

### RSS Processing Pipeline
1. **Parallel Fetching**: All feeds fetched simultaneously with individual timeouts
2. **Error Isolation**: Failed feeds don't block successful ones
3. **Content Normalization**: Standardizes article format across sources
4. **Date Filtering**: Removes articles older than 48 hours
5. **AI Relevance Scoring**: Keyword-based scoring system
6. **Deduplication**: String similarity matching to remove duplicates
7. **Ranking**: Sort by date and relevance score

### Performance Characteristics
- **Average Response Time**: 1.5-2.5 seconds
- **Timeout Handling**: 10 seconds per feed, 2 minute total
- **Caching**: 30-minute in-memory cache
- **Parallel Processing**: All feeds fetched concurrently
- **Error Recovery**: Graceful degradation with partial results

## Output Files

Every run automatically generates a timestamped markdown file in the `/output` directory:

**Filename Format**: `ainews-YYYY-MM-DD-HHMM.md`
**Example**: `ainews-2024-09-20-1415.md`

The markdown files contain:
- Formatted article list with headers
- Clickable source links
- Metadata footer with source count and timestamp

## Use Cases

- **Daily AI Updates**: Quick morning briefing on AI developments
- **Research**: Tracking AI industry trends and announcements
- **Documentation**: Automatic archival of AI news for reference
- **Integration**: Embed in workflows requiring AI news monitoring

## Troubleshooting

### Common Issues

**"No AI news found"**
- Check internet connection
- Some sources may be temporarily unavailable
- Try again in a few minutes

**"Command not found"**
- Ensure you're in the project directory
- Run `chmod +x bin/ainews` to make executable

**Slow performance**
- Check network connection
- Some RSS feeds may be responding slowly
- Results cached for 30 minutes to improve subsequent runs

### Error Handling
- Individual feed failures don't block other sources
- Partial results displayed when some sources are unavailable
- Clear error messages for common issues
- Automatic retry logic for transient failures

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Future Enhancements

- [ ] Custom source configuration via CLI flags
- [ ] JSON and plain text output formats
- [ ] Article categorization (funding, research, products)
- [ ] Sentiment analysis integration
- [ ] Email digest functionality
- [ ] Custom keyword filtering
- [ ] Integration with popular news readers

---

Built with ❤️ for the AI community
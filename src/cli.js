const { Command } = require('commander');
const chalk = require('chalk');
const RSSParser = require('../lib/rssParser');
const FeedProcessor = require('../lib/feedProcessor');

class AINewsCLI {
  constructor() {
    this.program = new Command();
    this.rssParser = new RSSParser();
    this.feedProcessor = new FeedProcessor();
    this.setupCommands();
  }

  setupCommands() {
    this.program
      .name('ainews')
      .description('CLI tool to fetch the latest AI industry news from trusted sources')
      .version('1.0.0');

    this.program
      .command('fetch')
      .alias('f')
      .description('Fetch latest AI news articles')
      .action(() => this.fetchNews());

    this.program
      .action(() => this.fetchNews());
  }

  async fetchNews() {
    try {
      console.log(chalk.blue('📰 Fetching AI News...'));

      const cachedResults = this.feedProcessor.getCachedResults();
      if (cachedResults) {
        this.displayResults(cachedResults);
        return;
      }

      const startTime = Date.now();

      const feedResults = await this.rssParser.fetchAllFeeds();
      const allArticles = this.rssParser.extractAllArticles(feedResults);

      const processedArticles = this.feedProcessor.processArticles(allArticles);

      this.feedProcessor.setCachedResults(processedArticles);

      const endTime = Date.now();
      const fetchTime = ((endTime - startTime) / 1000).toFixed(1);

      console.log(chalk.green(`\nCompleted in ${fetchTime}s`));

      this.displayResults(processedArticles);

    } catch (error) {
      console.error(chalk.red('❌ Error fetching news:'), error.message);
      process.exit(1);
    }
  }

  displayResults(articles) {
    if (articles.length === 0) {
      console.log(chalk.yellow('⚠️  No AI news found for today. Try again later.'));
      return;
    }

    console.log(chalk.blue.bold(`\n📰 AI News Today (${articles.length} articles found)\n`));

    articles.forEach((article, index) => {
      console.log(chalk.white.bold(`${index + 1}. [${article.title}]`));
      console.log(chalk.gray(`   Summary: ${article.description}`));
      console.log(chalk.cyan(`   Source: ${article.source} | ${article.link}`));
      console.log(chalk.green(`   Published: ${article.formattedDate}\n`));
    });

    const now = new Date();
    const timestamp = now.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });

    const successfulSources = articles.length > 0 ?
      [...new Set(articles.map(a => a.source))].length : 0;

    console.log(chalk.gray('---'));
    console.log(chalk.gray(`Fetched from ${successfulSources} sources • Last updated: ${timestamp}`));
  }

  run() {
    this.program.parse();
  }
}

module.exports = AINewsCLI;
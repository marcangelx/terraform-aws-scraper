const axios = require('axios');
const cheerio = require('cheerio');

/**
 * Scrapes a URL and returns structured rows ready for CSV export.
 * Extracts: headings (h1-h6), paragraphs, and links.
 *
 * @param {string} url - The page to scrape
 * @returns {Array<{type, text, href}>}
 */
async function scrape(url) {
  const { data: html } = await axios.get(url, {
    timeout: 15000,
    headers: {
      // Polite user-agent — identify as a scraper bot
      'User-Agent': 'aws-lambda-scraper/1.0 (+https://github.com/your-repo)',
      'Accept': 'text/html,application/xhtml+xml',
    },
  });

  const $ = cheerio.load(html);
  const rows = [];

  // Extract headings
  $('h1, h2, h3, h4, h5, h6').each((_, el) => {
    const text = $(el).text().trim();
    if (text) {
      rows.push({
        type: el.tagName.toLowerCase(),
        text,
        href: '',
      });
    }
  });

  // Extract paragraphs (skip very short ones — likely UI noise)
  $('p').each((_, el) => {
    const text = $(el).text().trim();
    if (text.length > 20) {
      rows.push({ type: 'paragraph', text, href: '' });
    }
  });

  // Extract links with their anchor text
  $('a[href]').each((_, el) => {
    const text = $(el).text().trim();
    const href = $(el).attr('href') || '';

    // Only keep absolute URLs and meaningful anchor text
    if (href.startsWith('http') && text.length > 1) {
      rows.push({ type: 'link', text, href });
    }
  });

  return rows;
}

module.exports = { scrape };

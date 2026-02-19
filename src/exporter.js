const { stringify } = require('csv-stringify/sync');

/**
 * Converts an array of scraped row objects to a CSV string.
 *
 * @param {Array<{type, text, href}>} rows
 * @returns {string} CSV content
 */
function toCSV(rows) {
  return stringify(rows, {
    header: true,
    columns: [
      { key: 'type', header: 'Type' },
      { key: 'text', header: 'Text' },
      { key: 'href', header: 'URL' },
    ],
  });
}

module.exports = { toCSV };

const { scrape } = require('./scraper');
const { toCSV } = require('./exporter');
const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const s3 = new S3Client({ region: process.env.S3_REGION });
const BUCKET = process.env.BUCKET_NAME;

exports.handler = async (event) => {
  try {
    const body = JSON.parse(event.body || '{}');
    const { url } = body;

    if (!url) {
      return response(400, { error: 'Missing required field: url' });
    }

    // Validate URL format
    new URL(url);

    console.log(`Scraping: ${url}`);
    const rows = await scrape(url);

    if (rows.length === 0) {
      return response(200, { message: 'No data extracted from page', rows: 0 });
    }

    // Convert to CSV
    const csv = await toCSV(rows);

    // Save to S3
    const domain = new URL(url).hostname.replace(/\./g, '-');
    const key = `scrapes/${Date.now()}-${domain}.csv`;

    await s3.send(new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: csv,
      ContentType: 'text/csv',
      Metadata: { 'source-url': url },
    }));

    // Generate a presigned download URL valid for 1 hour
    const downloadUrl = await getSignedUrl(
      s3,
      new GetObjectCommand({ Bucket: BUCKET, Key: key }),
      { expiresIn: 3600 }
    );

    console.log(`Saved ${rows.length} rows to s3://${BUCKET}/${key}`);

    return response(200, {
      rows: rows.length,
      file: key,
      download_url: downloadUrl,
      expires_in: '1 hour',
    });

  } catch (err) {
    if (err instanceof TypeError && err.message.includes('Invalid URL')) {
      return response(400, { error: 'Invalid URL format' });
    }

    console.error('Scraper error:', err.message);
    return response(500, { error: 'Scraping failed', detail: err.message });
  }
};

function response(statusCode, body) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  };
}

# terraform-aws-scraper

A serverless web scraper built on AWS — send a URL, get back a downloadable CSV.

Built with **Terraform + Lambda + API Gateway + S3**.

---

## How it works

```
POST /scrape  { "url": "https://example.com" }
        │
        ▼
   Lambda fetches the page (axios)
   Parses HTML with cheerio
   Extracts: headings, paragraphs, links
        │
        ▼
   Saves CSV to S3 (encrypted, auto-expires in 7 days)
        │
        ▼
   Returns presigned download URL (valid 1 hour)
```

---

## Stack

| Layer      | Service                        |
|------------|--------------------------------|
| Runtime    | AWS Lambda (Node.js 20.x)      |
| API        | API Gateway v2 (HTTP API)      |
| Storage    | S3 (encrypted, private)        |
| IaC        | Terraform >= 1.7               |

---

## Project Structure

```
terraform-aws-scraper/
├── main.tf              # All infra: Lambda, API Gateway, S3, IAM
├── variables.tf         # app_name, aws_region
├── outputs.tf           # api_url, bucket_name
├── terraform.tfvars     # Your values
├── backend.tf           # Remote state config (optional)
├── src/
│   ├── index.js         # Lambda handler — orchestrates scrape + S3 upload
│   ├── scraper.js       # axios + cheerio: fetches and parses HTML
│   ├── exporter.js      # Converts rows to CSV via csv-stringify
│   └── package.json     # Dependencies
└── CLAUDE.md            # AI coding context (Claude Code)
```

---

## Prerequisites

- [Terraform >= 1.7](https://developer.hashicorp.com/terraform/install)
- [Node.js >= 20](https://nodejs.org/)
- AWS account with credentials configured (`aws configure`)

---

## Deploy

### 1. Install Lambda dependencies

```bash
cd src && npm install && cd ..
```

> This packages `node_modules` into the Lambda zip — required before first deploy.

### 2. Deploy infrastructure

```bash
terraform init
terraform plan -out=tfplan
terraform apply tfplan
```

### 3. Get your endpoint

```bash
terraform output api_url
```

---

## Usage

### Scrape a page

```bash
curl -X POST https://<your-api-id>.execute-api.ap-southeast-1.amazonaws.com/scrape \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com"}'
```

### Response

```json
{
  "rows": 27,
  "file": "scrapes/1700000000000-example-com.csv",
  "download_url": "https://s3.amazonaws.com/...",
  "expires_in": "1 hour"
}
```

Open `download_url` in your browser to download the CSV immediately.

---

## CSV Output Format

| Type      | Text                              | URL                        |
|-----------|-----------------------------------|----------------------------|
| h1        | About Us                          |                            |
| h2        | Our Mission                       |                            |
| paragraph | We build software that...         |                            |
| link      | Contact Us                        | https://example.com/contact|

---

## Customising the Scraper

Edit `src/scraper.js` to extract different content. Example — scrape a table:

```js
$('table tr').each((_, row) => {
  const cols = $(row).find('td').map((_, td) => $(td).text().trim()).get();
  if (cols.length) rows.push({ type: 'row', text: cols.join(' | '), href: '' });
});
```

After any code change, redeploy:

```bash
terraform apply -auto-approve
```

---

## Redeploy After Code Changes

```bash
# 1. Make your changes in src/
# 2. Redeploy (Terraform detects zip hash changed)
terraform apply -auto-approve
```

---

## Infrastructure Notes

| Setting              | Value                          |
|----------------------|--------------------------------|
| Lambda timeout       | 60 seconds                     |
| Lambda memory        | 512 MB                         |
| S3 encryption        | AES-256 (always on)            |
| S3 public access     | Blocked                        |
| CSV expiry           | Auto-deleted after 7 days      |
| Download link expiry | 1 hour presigned URL           |

---

## Tear Down

```bash
terraform destroy
```

> ⚠️ This deletes all AWS resources including the S3 bucket and any stored CSVs.

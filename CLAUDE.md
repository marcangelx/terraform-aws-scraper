---
name: terraform-aws-infra-guide
description: |
  Guidance and operational rules for working with the Terraform AWS infrastructure project.
  Provides context on structure, workflows, AWS best practices, naming, state management,
  modular code patterns, security policies, CI/CD integration, and safe agent behavior.
version: 1.0.0
category: infrastructure
tags:
  - terraform
  - aws
  - infrastructure-as-code
  - devops
  - automation
  - ci/cd
prerequisites:
  - Basics of Terraform & AWS
  - Git familiarity
allowed-tools:
  - Bash
  - Terraform CLI
  - Grep
  - Glob
---

## Project Intent & Context
MVP web scraper: Lambda + API Gateway + S3.
POST a URL → scrapes headings, paragraphs, links → saves CSV to S3 → returns presigned download URL.
Flat single-directory structure — no modules, no environments, just fast deployment.

## App Structure
- `src/index.js`   — Lambda handler (validates input, orchestrates scrape + upload)
- `src/scraper.js` — axios + cheerio scraping logic
- `src/exporter.js` — converts rows to CSV via csv-stringify
- `main.tf`        — Lambda + API Gateway + S3 bucket (with encryption, lifecycle, IAM)

## API
POST `/scrape`
```json
{ "url": "https://example.com" }
```
Response:
```json
{ "rows": 42, "file": "scrapes/1234-example-com.csv", "download_url": "https://...", "expires_in": "1 hour" }
```

---

## Operational Rules

### 1. Initialization & Planning
- Always run `terraform init` before reading, planning, or applying changes.
- NEVER suggest applying or modifying infrastructure without first generating a plan.

### 2. Apply Confirmation
- Only run `terraform apply tfplan` after **explicit user approval**.

### 3. Always Validate
- After modifying Terraform: `terraform fmt` then `terraform validate`.

### 4. AWS & Security Standards
- S3 bucket has encryption, versioning, public access blocked, and 7-day lifecycle.
- Lambda IAM is scoped to s3:PutObject + s3:GetObject on the scrapes bucket only.

### 5. Quick Reference
```bash
# Install dependencies
cd src && npm install

# Deploy
terraform init
terraform plan -out=tfplan
terraform apply tfplan

# Test
curl -X POST $(terraform output -raw api_url) \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com"}'
```

## Safety Controls
- Do not run `terraform destroy` without explicit user confirmation.
- Ask before adding new IAM permissions.

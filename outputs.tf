output "api_url" {
  description = "POST to this endpoint: { \"url\": \"https://example.com\" }"
  value       = "${aws_apigatewayv2_stage.default.invoke_url}/scrape"
}

output "bucket_name" {
  description = "S3 bucket where CSVs are stored (auto-deleted after 7 days)"
  value       = aws_s3_bucket.scrapes.id
}

variable "app_name" {
  description = "App name — used for all resource names"
  type        = string
  default     = "web-scraper"
}

variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "ap-southeast-1"
}

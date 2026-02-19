# Uncomment when ready for remote state:
#
# terraform {
#   backend "s3" {
#     bucket         = "my-app-tfstate-<account-id>"
#     key            = "scraper/terraform.tfstate"
#     region         = "ap-southeast-1"
#     encrypt        = true
#     dynamodb_table = "terraform-locks"
#   }
# }

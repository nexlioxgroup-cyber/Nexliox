// Terragrunt configuration for IAM module
include {
  path = find_in_parent_folders("terragrunt.hcl")
}

terraform {
  source = "../../terraform//iam"
}

inputs = {
  environment = "development"
}
// Terragrunt configuration for EKS module
include {
  path = find_in_parent_folders("terragrunt.hcl")
}

terraform {
  source = "../../terraform//eks"
}

dependencies {
  paths = ["../vpc"]
}

inputs = {
  desired_size   = 2
  max_size       = 3
  min_size       = 1
  instance_types = ["t3.medium"]
}
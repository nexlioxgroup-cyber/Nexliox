// Terragrunt configuration for VPC module
include {
  path = find_in_parent_folders("terragrunt.hcl")
}

terraform {
  source = "../../terraform//vpc"
}

inputs = {
  vpc_cidr             = "10.0.0.0/16"
  public_subnet_cidrs  = ["10.0.1.0/24", "10.0.2.0/24", "10.0.3.0/24"]
  availability_zones   = ["us-west-2a", "us-west-2b", "us-west-2c"]
  environment          = "development"
}
// Terragrunt configuration for Redis module
include {
  path = find_in_parent_folders("terragrunt.hcl")
}

terraform {
  source = "../../terraform//redis"
}

dependencies {
  paths = ["../vpc"]
}

inputs = {
  node_type       = "cache.t3.micro"
  num_cache_nodes = 1
  engine_version  = "6.2"
}
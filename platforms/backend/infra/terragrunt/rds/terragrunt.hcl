// Terragrunt configuration for RDS module
include {
  path = find_in_parent_folders("terragrunt.hcl")
}

terraform {
  source = "../../terraform//rds"
}

dependencies {
  paths = ["../vpc"]
}

inputs = {
  db_username       = "nexliox"
  db_password       = "password123"  # In production, use a secret manager
  engine_version    = "13"
  instance_class    = "db.t3.micro"
  allocated_storage = 20
}
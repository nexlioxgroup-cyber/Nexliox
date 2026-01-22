// Terragrunt configuration for Nexliox Platform
// This is the root terragrunt.hcl file that defines the remote state backend

remote_state {
  backend = "s3"
  config = {
    bucket         = "nexliox-terraform-state-${get_aws_account_id()}"
    key            = "${path_relative_to_include()}/terraform.tfstate"
    region         = "us-west-2"
    encrypt        = true
    dynamodb_table = "nexliox-terraform-state-lock"
  }
}

// Automatically store tfstate files in an S3 bucket
terraform {
  extra_arguments "common_vars" {
    commands = get_terraform_commands_that_need_vars()

    arguments = [
      "-var-file=${get_terragrunt_dir()}/../terraform/terraform.tfvars"
    ]
  }
}

// Include the root terraform configuration
include {
  path = find_in_parent_folders("terraform/main.tf")
}
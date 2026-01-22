# Root Terraform Configuration for Nexliox Platform

provider "aws" {
  region = var.aws_region
}

# VPC Module
module "vpc" {
  source = "./vpc"

  vpc_cidr             = var.vpc_cidr
  public_subnet_cidrs  = var.public_subnet_cidrs
  availability_zones   = var.availability_zones
  environment          = var.environment
}

# RDS Module
module "rds" {
  source = "./rds"

  subnet_ids             = module.vpc.public_subnet_ids
  vpc_id                 = module.vpc.vpc_id
  allowed_cidr_blocks    = [var.vpc_cidr]
  environment            = var.environment
  db_username            = var.db_username
  db_password            = var.db_password
  engine_version         = var.db_engine_version
  instance_class         = var.db_instance_class
  allocated_storage      = var.db_allocated_storage
}

# Redis Module
module "redis" {
  source = "./redis"

  subnet_ids          = module.vpc.public_subnet_ids
  vpc_id              = module.vpc.vpc_id
  allowed_cidr_blocks = [var.vpc_cidr]
  environment         = var.environment
  node_type           = var.redis_node_type
  num_cache_nodes     = var.redis_num_cache_nodes
  engine_version      = var.redis_engine_version
}

# EKS Module
module "eks" {
  source = "./eks"

  subnet_ids     = module.vpc.public_subnet_ids
  environment    = var.environment
  desired_size   = var.eks_desired_size
  max_size       = var.eks_max_size
  min_size       = var.eks_min_size
  instance_types = var.eks_instance_types
}

# IAM Module
module "iam" {
  source = "./iam"

  environment = var.environment
}
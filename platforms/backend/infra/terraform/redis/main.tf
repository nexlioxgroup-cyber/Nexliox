# Redis Module for Nexliox Platform

resource "aws_elasticache_subnet_group" "nexliox_redis_subnet_group" {
  name       = "nexliox-redis-subnet-group-${var.environment}"
  subnet_ids = var.subnet_ids

  tags = {
    Name        = "nexliox-redis-subnet-group"
    Environment = var.environment
  }
}

resource "aws_security_group" "nexliox_redis_sg" {
  name        = "nexliox-redis-sg-${var.environment}"
  description = "Security group for Redis cluster"
  vpc_id      = var.vpc_id

  ingress {
    from_port   = 6379
    to_port     = 6379
    protocol    = "tcp"
    cidr_blocks = var.allowed_cidr_blocks
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name        = "nexliox-redis-sg"
    Environment = var.environment
  }
}

resource "aws_elasticache_cluster" "nexliox_redis" {
  cluster_id           = "nexliox-redis-${var.environment}"
  engine               = "redis"
  node_type            = var.node_type
  num_cache_nodes      = var.num_cache_nodes
  parameter_group_name = var.parameter_group_name
  engine_version       = var.engine_version
  port                 = 6379
  subnet_group_name    = aws_elasticache_subnet_group.nexliox_redis_subnet_group.name
  security_group_ids   = [aws_security_group.nexliox_redis_sg.id]
  maintenance_window   = var.maintenance_window
  snapshot_window      = var.snapshot_window
  snapshot_retention_limit = var.snapshot_retention_limit

  tags = {
    Name        = "nexliox-redis"
    Environment = var.environment
  }
}
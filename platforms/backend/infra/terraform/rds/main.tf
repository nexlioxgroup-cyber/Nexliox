# RDS Module for Nexliox Platform

resource "aws_db_subnet_group" "nexliox_db_subnet_group" {
  name       = "nexliox-db-subnet-group-${var.environment}"
  subnet_ids = var.subnet_ids

  tags = {
    Name        = "nexliox-db-subnet-group"
    Environment = var.environment
  }
}

resource "aws_security_group" "nexliox_rds_sg" {
  name        = "nexliox-rds-sg-${var.environment}"
  description = "Security group for RDS instances"
  vpc_id      = var.vpc_id

  ingress {
    from_port   = 5432
    to_port     = 5432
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
    Name        = "nexliox-rds-sg"
    Environment = var.environment
  }
}

resource "aws_db_instance" "nexliox_postgres" {
  identifier             = "nexliox-postgres-${var.environment}"
  engine                 = "postgres"
  engine_version         = var.engine_version
  instance_class         = var.instance_class
  allocated_storage      = var.allocated_storage
  storage_type           = "gp2"
  storage_encrypted      = true
  username               = var.db_username
  password               = var.db_password
  db_subnet_group_name   = aws_db_subnet_group.nexliox_db_subnet_group.name
  vpc_security_group_ids = [aws_security_group.nexliox_rds_sg.id]
  parameter_group_name   = aws_db_parameter_group.nexliox_postgres_param_group.name
  multi_az               = var.multi_az
  backup_retention_period = var.backup_retention_period
  backup_window          = var.backup_window
  maintenance_window     = var.maintenance_window
  skip_final_snapshot    = var.skip_final_snapshot

  tags = {
    Name        = "nexliox-postgres"
    Environment = var.environment
  }
}

resource "aws_db_parameter_group" "nexliox_postgres_param_group" {
  name   = "nexliox-postgres-param-group-${var.environment}"
  family = "postgres${var.engine_version}"

  parameter {
    name  = "log_connections"
    value = "1"
  }

  tags = {
    Name        = "nexliox-postgres-param-group"
    Environment = var.environment
  }
}
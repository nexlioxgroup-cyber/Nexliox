# Outputs for RDS Module

output "db_endpoint" {
  description = "The endpoint of the RDS instance"
  value       = aws_db_instance.nexliox_postgres.endpoint
}

output "db_address" {
  description = "The address of the RDS instance"
  value       = aws_db_instance.nexliox_postgres.address
}

output "db_port" {
  description = "The port of the RDS instance"
  value       = aws_db_instance.nexliox_postgres.port
}

output "db_security_group_id" {
  description = "The ID of the RDS security group"
  value       = aws_security_group.nexliox_rds_sg.id
}
# Outputs for VPC Module

output "vpc_id" {
  description = "The ID of the VPC"
  value       = aws_vpc.nexliox_vpc.id
}

output "public_subnet_ids" {
  description = "List of public subnet IDs"
  value       = aws_subnet.public_subnets[*].id
}

output "public_route_table_id" {
  description = "The ID of the public route table"
  value       = aws_route_table.public_rt.id
}
# Outputs for IAM Module

output "admin_group_name" {
  description = "The name of the admin group"
  value       = aws_iam_group.nexliox_admins.name
}

output "developer_group_name" {
  description = "The name of the developer group"
  value       = aws_iam_group.nexliox_developers.name
}

output "devops_group_name" {
  description = "The name of the devops group"
  value       = aws_iam_group.nexliox_devops.name
}
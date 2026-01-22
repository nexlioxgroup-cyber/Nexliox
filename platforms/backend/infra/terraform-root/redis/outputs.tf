# Outputs for Redis Module

output "redis_endpoint" {
  description = "The endpoint of the Redis cluster"
  value       = aws_elasticache_cluster.nexliox_redis.cache_nodes[0].address
}

output "redis_port" {
  description = "The port of the Redis cluster"
  value       = aws_elasticache_cluster.nexliox_redis.cache_nodes[0].port
}

output "redis_security_group_id" {
  description = "The ID of the Redis security group"
  value       = aws_security_group.nexliox_redis_sg.id
}
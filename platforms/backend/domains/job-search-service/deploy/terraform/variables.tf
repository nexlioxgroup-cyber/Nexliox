# Auth Service Terraform Variables

variable "namespace" {
  description = "Kubernetes namespace to deploy the Auth Service"
  type        = string
  default     = "auth"
}

variable "helm_repository" {
  description = "Helm repository URL"
  type        = string
  default     = "./../helm"
}

variable "helm_chart_name" {
  description = "Helm chart name"
  type        = string
  default     = "job-search-service"
}

variable "helm_chart_version" {
  description = "Helm chart version"
  type        = string
  default     = "1.0.0"
}

variable "replica_count" {
  description = "Number of replicas"
  type        = number
  default     = 1
}

variable "image_repository" {
  description = "Docker image repository"
  type        = string
  default     = "nexliox/job-search-service"
}

variable "image_tag" {
  description = "Docker image tag"
  type        = string
  default     = "latest"
}

variable "service_port" {
  description = "Service port"
  type        = number
  default     = 3000
}

variable "ingress_enabled" {
  description = "Enable ingress"
  type        = bool
  default     = true
}

variable "ingress_host" {
  description = "Ingress host"
  type        = string
  default     = "auth.nexliox.local"
}

variable "db_host" {
  description = "Database host"
  type        = string
  default     = "postgres"
}

variable "db_port" {
  description = "Database port"
  type        = number
  default     = 5432
}

variable "db_name" {
  description = "Database name"
  type        = string
  default     = "nexliox_auth"
}

variable "db_user" {
  description = "Database user"
  type        = string
  default     = "postgres"
}

variable "redis_url" {
  description = "Redis URL"
  type        = string
  default     = "redis://redis:6379"
}

variable "kafka_brokers" {
  description = "Kafka brokers"
  type        = string
  default     = "kafka:9092"
}

variable "log_level" {
  description = "Log level"
  type        = string
  default     = "info"
}

variable "cpu_limit" {
  description = "CPU limit"
  type        = string
  default     = "500m"
}

variable "memory_limit" {
  description = "Memory limit"
  type        = string
  default     = "512Mi"
}

variable "cpu_request" {
  description = "CPU request"
  type        = string
  default     = "100m"
}

variable "memory_request" {
  description = "Memory request"
  type        = string
  default     = "128Mi"
}

variable "min_replicas" {
  description = "Minimum replicas for autoscaling"
  type        = number
  default     = 1
}

variable "max_replicas" {
  description = "Maximum replicas for autoscaling"
  type        = number
  default     = 10
}

variable "target_cpu_utilization" {
  description = "Target CPU utilization for autoscaling"
  type        = number
  default     = 80
}

variable "target_memory_utilization" {
  description = "Target memory utilization for autoscaling"
  type        = number
  default     = 80
}

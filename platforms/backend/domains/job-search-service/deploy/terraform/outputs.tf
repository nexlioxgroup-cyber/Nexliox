# Auth Service Terraform Outputs

output "namespace" {
  description = "The namespace where the Auth Service is deployed"
  value       = kubernetes_namespace.auth.metadata[0].name
}

output "service_name" {
  description = "The name of the Auth Service"
  value       = helm_release.auth_service.name
}

output "service_url" {
  description = "The URL of the Auth Service"
  value       = var.ingress_enabled ? "http://${var.ingress_host}" : "http://${helm_release.auth_service.name}.${kubernetes_namespace.auth.metadata[0].name}:${var.service_port}"
}

output "helm_release_name" {
  description = "The name of the Helm release"
  value       = helm_release.auth_service.name
}

output "helm_release_version" {
  description = "The version of the Helm release"
  value       = helm_release.auth_service.version
}

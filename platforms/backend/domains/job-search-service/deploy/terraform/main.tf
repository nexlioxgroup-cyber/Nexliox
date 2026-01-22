# Auth Service Terraform Module
# This module deploys the Auth Service on Kubernetes using the Helm chart

terraform {
  required_version = ">= 1.0"
  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = ">= 2.0"
    }
    helm = {
      source  = "hashicorp/helm"
      version = ">= 2.0"
    }
  }
}

resource "kubernetes_namespace" "auth" {
  metadata {
    name = var.namespace
    labels = {
      "app" = "job-search-service"
    }
  }
}

resource "helm_release" "auth_service" {
  name       = "job-search-service"
  repository = var.helm_repository
  chart      = var.helm_chart_name
  version    = var.helm_chart_version
  namespace  = kubernetes_namespace.auth.metadata[0].name

  values = [
    templatefile("${path.module}/values.yaml.tftpl", {
      replica_count                    = var.replica_count
      image_repository                = var.image_repository
      image_tag                       = var.image_tag
      service_port                    = var.service_port
      ingress_enabled                 = var.ingress_enabled
      ingress_host                    = var.ingress_host
      db_host                         = var.db_host
      db_port                         = var.db_port
      db_name                         = var.db_name
      db_user                         = var.db_user
      redis_url                       = var.redis_url
      kafka_brokers                   = var.kafka_brokers
      log_level                       = var.log_level
      cpu_limit                       = var.cpu_limit
      memory_limit                    = var.memory_limit
      cpu_request                     = var.cpu_request
      memory_request                  = var.memory_request
      min_replicas                    = var.min_replicas
      max_replicas                    = var.max_replicas
      target_cpu_utilization          = var.target_cpu_utilization
      target_memory_utilization       = var.target_memory_utilization
    })
  ]

  set {
    name  = "replicaCount"
    value = var.replica_count
  }

  set {
    name  = "image.repository"
    value = var.image_repository
  }

  set {
    name  = "image.tag"
    value = var.image_tag
  }

  set {
    name  = "service.port"
    value = var.service_port
  }

  set {
    name  = "ingress.enabled"
    value = var.ingress_enabled
  }

  set {
    name  = "ingress.hosts[0].host"
    value = var.ingress_host
  }

  depends_on = [kubernetes_namespace.auth]
}

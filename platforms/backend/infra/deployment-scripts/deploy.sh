#!/bin/bash

# Nexliox Platform Deployment Script
# This script automates the deployment of the entire Nexliox platform to Kubernetes

set -e  # Exit immediately if a command exits with a non-zero status

echo "Starting Nexliox Platform Deployment..."

# Check if required tools are installed
echo "Checking prerequisites..."
command -v kubectl >/dev/null 2>&1 || { echo >&2 "kubectl is required but not installed. Aborting."; exit 1; }
command -v helm >/dev/null 2>&1 || { echo >&2 "helm is required but not installed. Aborting."; exit 1; }
command -v docker >/dev/null 2>&1 || { echo >&2 "docker is required but not installed. Aborting."; exit 1; }

# Set environment variables
ENVIRONMENT=${1:-production}
NAMESPACE=${2:-nexliox}
REGION=${3:-us-east-1}

echo "Deploying to environment: $ENVIRONMENT"
echo "Using namespace: $NAMESPACE"
echo "Using region: $REGION"

# Create namespace if it doesn't exist
echo "Creating namespace $NAMESPACE..."
kubectl create namespace $NAMESPACE || true

# Deploy infrastructure components
echo "Deploying infrastructure components..."

# Deploy Vault for secrets management
echo "Deploying Vault..."
kubectl apply -f ../manifests/vault/deployment.yaml

# Deploy observability stack
echo "Deploying observability stack..."
kubectl apply -f ../manifests/observability-stack.yaml

# Wait for infrastructure to be ready
echo "Waiting for infrastructure to be ready..."
kubectl wait --for=condition=available --timeout=300s deployment/vault -n vault
kubectl wait --for=condition=available --timeout=300s deployment/jaeger
kubectl wait --for=condition=available --timeout=300s deployment/prometheus
kubectl wait --for=condition=available --timeout=300s deployment/grafana
kubectl wait --for=condition=available --timeout=300s deployment/otel-collector

# Deploy platform services using Helm
echo "Deploying platform services..."

# Deploy services in order of dependencies
SERVICES=(
  "auth-service"
  "user-profile-service"
  "social-feed-service"
  "chat-calls-service"
  "video-service"
  "ecommerce-service"
  "payments-orchestration-service"
  "community-live-service"
  "content-creation-service"
  "creator-studio-analytics-service"
  "events-scheduling-service"
  "help-support-service"
  "knowledge-qa-service"
  "monetization-ads-service"
  "recommendation-engine"
  "search-discovery-service"
  "social-graph-service"
  "story-status-service"
  "user-notification-service"
  "user-settings-privacy-service"
  "ai-gateway"
)

for SERVICE in "${SERVICES[@]}"; do
  echo "Deploying $SERVICE..."
  helm upgrade --install $SERVICE ../helm/$SERVICE \
    --namespace $NAMESPACE \
    --set environment=$ENVIRONMENT \
    --set region=$REGION \
    --wait
done

# Deploy API Gateway
echo "Deploying API Gateway..."
kubectl apply -f ../k8s/api-gateway.yaml

# Deploy ArgoCD applications
echo "Deploying ArgoCD applications..."
kubectl apply -f ../argocd/project.yaml
for SERVICE in "${SERVICES[@]}"; do
  kubectl apply -f ../argocd/$SERVICE.yaml
done

# Wait for all services to be ready
echo "Waiting for all services to be ready..."
for SERVICE in "${SERVICES[@]}"; do
  kubectl wait --for=condition=available --timeout=300s deployment/$SERVICE -n $NAMESPACE
done

# Deploy blue/green deployment strategy example
echo "Deploying blue/green deployment strategy example..."
kubectl apply -f ../k8s/blue-green-deployment.yaml

echo "Deployment completed successfully!"

# Display service endpoints
echo "Service endpoints:"
kubectl get svc -n $NAMESPACE

echo "Observability endpoints:"
echo "  Jaeger UI: http://localhost:16686"
echo "  Prometheus: http://localhost:9090"
echo "  Grafana: http://localhost:3000 (admin/admin)"
echo "  API Gateway: http://localhost:80"

echo "To access services locally, run:"
echo "  kubectl port-forward svc/api-gateway 80:80 -n $NAMESPACE"
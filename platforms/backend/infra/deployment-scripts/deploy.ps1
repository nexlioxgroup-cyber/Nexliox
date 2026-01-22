# Nexliox Platform Deployment Script for Windows
# This script automates the deployment of the entire Nexliox platform to Kubernetes

param(
    [string]$Environment = "production",
    [string]$Namespace = "nexliox",
    [string]$Region = "us-east-1"
)

Write-Host "Starting Nexliox Platform Deployment..." -ForegroundColor Green

# Check if required tools are installed
Write-Host "Checking prerequisites..." -ForegroundColor Yellow

try {
    kubectl version --client | Out-Null
    Write-Host "kubectl is installed" -ForegroundColor Green
} catch {
    Write-Error "kubectl is required but not installed. Aborting."
    exit 1
}

try {
    helm version | Out-Null
    Write-Host "helm is installed" -ForegroundColor Green
} catch {
    Write-Error "helm is required but not installed. Aborting."
    exit 1
}

try {
    docker --version | Out-Null
    Write-Host "docker is installed" -ForegroundColor Green
} catch {
    Write-Error "docker is required but not installed. Aborting."
    exit 1
}

Write-Host "Deploying to environment: $Environment" -ForegroundColor Cyan
Write-Host "Using namespace: $Namespace" -ForegroundColor Cyan
Write-Host "Using region: $Region" -ForegroundColor Cyan

# Create namespace if it doesn't exist
Write-Host "Creating namespace $Namespace..." -ForegroundColor Yellow
kubectl create namespace $Namespace 2>$null

# Deploy infrastructure components
Write-Host "Deploying infrastructure components..." -ForegroundColor Yellow

# Deploy Vault for secrets management
Write-Host "Deploying Vault..." -ForegroundColor Yellow
kubectl apply -f ..\manifests\vault\deployment.yaml

# Deploy observability stack
Write-Host "Deploying observability stack..." -ForegroundColor Yellow
kubectl apply -f ..\manifests\observability-stack.yaml

# Wait for infrastructure to be ready
Write-Host "Waiting for infrastructure to be ready..." -ForegroundColor Yellow
kubectl wait --for=condition=available --timeout=300s deployment/vault -n vault
kubectl wait --for=condition=available --timeout=300s deployment/jaeger
kubectl wait --for=condition=available --timeout=300s deployment/prometheus
kubectl wait --for=condition=available --timeout=300s deployment/grafana
kubectl wait --for=condition=available --timeout=300s deployment/otel-collector

# Deploy platform services using Helm
Write-Host "Deploying platform services..." -ForegroundColor Yellow

# Deploy services in order of dependencies
$Services = @(
    "auth-service",
    "user-profile-service",
    "social-feed-service",
    "chat-calls-service",
    "video-service",
    "ecommerce-service",
    "payments-orchestration-service",
    "community-live-service",
    "content-creation-service",
    "creator-studio-analytics-service",
    "events-scheduling-service",
    "help-support-service",
    "knowledge-qa-service",
    "monetization-ads-service",
    "recommendation-engine",
    "search-discovery-service",
    "social-graph-service",
    "story-status-service",
    "user-notification-service",
    "user-settings-privacy-service",
    "ai-gateway"
)

foreach ($Service in $Services) {
    Write-Host "Deploying $Service..." -ForegroundColor Yellow
    helm upgrade --install $Service "..\helm\$Service" `
        --namespace $Namespace `
        --set environment=$Environment `
        --set region=$Region `
        --wait
}

# Deploy API Gateway
Write-Host "Deploying API Gateway..." -ForegroundColor Yellow
kubectl apply -f ..\k8s\api-gateway.yaml

# Deploy ArgoCD applications
Write-Host "Deploying ArgoCD applications..." -ForegroundColor Yellow
kubectl apply -f ..\argocd\project.yaml
foreach ($Service in $Services) {
    kubectl apply -f "..\argocd\$Service.yaml"
}

# Wait for all services to be ready
Write-Host "Waiting for all services to be ready..." -ForegroundColor Yellow
foreach ($Service in $Services) {
    kubectl wait --for=condition=available --timeout=300s deployment/$Service -n $Namespace
}

# Deploy blue/green deployment strategy example
Write-Host "Deploying blue/green deployment strategy example..." -ForegroundColor Yellow
kubectl apply -f ..\k8s\blue-green-deployment.yaml

Write-Host "Deployment completed successfully!" -ForegroundColor Green

# Display service endpoints
Write-Host "Service endpoints:" -ForegroundColor Cyan
kubectl get svc -n $Namespace

Write-Host "Observability endpoints:" -ForegroundColor Cyan
Write-Host "  Jaeger UI: http://localhost:16686"
Write-Host "  Prometheus: http://localhost:9090"
Write-Host "  Grafana: http://localhost:3000 (admin/admin)"
Write-Host "  API Gateway: http://localhost:80"

Write-Host "To access services locally, run:" -ForegroundColor Cyan
Write-Host "  kubectl port-forward svc/api-gateway 80:80 -n $Namespace"
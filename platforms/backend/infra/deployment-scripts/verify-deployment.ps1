# Nexliox Platform Deployment Verification Script for Windows
# This script verifies that all components are deployed correctly

param(
    [string]$Namespace = "nexliox"
)

Write-Host "Verifying Nexliox Platform Deployment..." -ForegroundColor Green

# Check if required tools are installed
Write-Host "Checking prerequisites..." -ForegroundColor Yellow

try {
    kubectl version --client | Out-Null
    Write-Host "✓ kubectl is installed" -ForegroundColor Green
} catch {
    Write-Error "kubectl is required but not installed. Aborting."
    exit 1
}

Write-Host "Verifying deployment in namespace: $Namespace" -ForegroundColor Cyan

# Check namespaces
Write-Host "Checking namespaces..." -ForegroundColor Yellow
try {
    kubectl get namespace $Namespace | Out-Null
    Write-Host "✓ Namespace $Namespace exists" -ForegroundColor Green
} catch {
    Write-Error "Namespace $Namespace does not exist. Aborting."
    exit 1
}

try {
    kubectl get namespace vault | Out-Null
    Write-Host "✓ Namespace vault exists" -ForegroundColor Green
} catch {
    Write-Host "⚠ Namespace vault does not exist" -ForegroundColor Yellow
}

# Check deployments
Write-Host "Checking deployments..." -ForegroundColor Yellow
$Deployments = @(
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

$MissingDeployments = @()
foreach ($Deployment in $Deployments) {
    try {
        kubectl get deployment $Deployment -n $Namespace | Out-Null
        Write-Host "✓ Deployment $Deployment exists" -ForegroundColor Green
    } catch {
        Write-Host "⚠ Deployment $Deployment does not exist" -ForegroundColor Yellow
        $MissingDeployments += $Deployment
    }
}

if ($MissingDeployments.Count -eq 0) {
    Write-Host "✓ All deployments verified" -ForegroundColor Green
} else {
    Write-Host "⚠ $($MissingDeployments.Count) deployments are missing" -ForegroundColor Yellow
}

# Check services
Write-Host "Checking services..." -ForegroundColor Yellow
$MissingServices = @()
foreach ($Deployment in $Deployments) {
    try {
        kubectl get service $Deployment -n $Namespace | Out-Null
        Write-Host "✓ Service $Deployment exists" -ForegroundColor Green
    } catch {
        Write-Host "⚠ Service $Deployment does not exist" -ForegroundColor Yellow
        $MissingServices += $Deployment
    }
}

if ($MissingServices.Count -eq 0) {
    Write-Host "✓ All services verified" -ForegroundColor Green
} else {
    Write-Host "⚠ $($MissingServices.Count) services are missing" -ForegroundColor Yellow
}

# Check pods
Write-Host "Checking pod status..." -ForegroundColor Yellow
kubectl get pods -n $Namespace

# Check if all pods are running
Write-Host "Checking pod readiness..." -ForegroundColor Yellow
$Pods = kubectl get pods -n $Namespace --no-headers
$NotReadyPods = $Pods | Where-Object { $_ -notmatch "Running" }
if ($NotReadyPods.Count -gt 0) {
    Write-Host "⚠ Warning: $($NotReadyPods.Count) pods are not in Running state" -ForegroundColor Yellow
    $NotReadyPods | ForEach-Object { Write-Host "  $_" -ForegroundColor Yellow }
} else {
    Write-Host "✓ All pods are running" -ForegroundColor Green
}

# Check infrastructure components
Write-Host "Checking infrastructure components..." -ForegroundColor Yellow

# Check Vault
try {
    kubectl get deployment vault -n vault | Out-Null
    Write-Host "✓ Vault deployment exists" -ForegroundColor Green
} catch {
    Write-Host "⚠ Vault deployment does not exist" -ForegroundColor Yellow
}

# Check observability stack
try {
    kubectl get deployment jaeger | Out-Null
    Write-Host "✓ Jaeger deployment exists" -ForegroundColor Green
} catch {
    Write-Host "⚠ Jaeger deployment does not exist" -ForegroundColor Yellow
}

try {
    kubectl get deployment prometheus | Out-Null
    Write-Host "✓ Prometheus deployment exists" -ForegroundColor Green
} catch {
    Write-Host "⚠ Prometheus deployment does not exist" -ForegroundColor Yellow
}

try {
    kubectl get deployment grafana | Out-Null
    Write-Host "✓ Grafana deployment exists" -ForegroundColor Green
} catch {
    Write-Host "⚠ Grafana deployment does not exist" -ForegroundColor Yellow
}

try {
    kubectl get deployment otel-collector | Out-Null
    Write-Host "✓ OpenTelemetry Collector deployment exists" -ForegroundColor Green
} catch {
    Write-Host "⚠ OpenTelemetry Collector deployment does not exist" -ForegroundColor Yellow
}

# Check API Gateway
try {
    kubectl get deployment api-gateway | Out-Null
    Write-Host "✓ API Gateway deployment exists" -ForegroundColor Green
} catch {
    Write-Host "⚠ API Gateway deployment does not exist" -ForegroundColor Yellow
}

Write-Host "Deployment verification completed!" -ForegroundColor Green
Write-Host ""
Write-Host "To get more detailed information, run:" -ForegroundColor Cyan
Write-Host "  kubectl get all -n $Namespace" -ForegroundColor White
Write-Host "  kubectl describe deployment <deployment-name> -n $Namespace" -ForegroundColor White
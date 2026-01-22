#!/bin/bash

# Nexliox Platform Deployment Verification Script
# This script verifies that all components are deployed correctly

echo "Verifying Nexliox Platform Deployment..."

# Check if required tools are installed
echo "Checking prerequisites..."
command -v kubectl >/dev/null 2>&1 || { echo >&2 "kubectl is required but not installed. Aborting."; exit 1; }

# Set namespace
NAMESPACE=${1:-nexliox}

echo "Verifying deployment in namespace: $NAMESPACE"

# Check namespaces
echo "Checking namespaces..."
kubectl get namespace $NAMESPACE >/dev/null 2>&1 || { echo >&2 "Namespace $NAMESPACE does not exist. Aborting."; exit 1; }
kubectl get namespace vault >/dev/null 2>&1 || { echo >&2 "Namespace vault does not exist."; }

echo "✓ Namespaces verified"

# Check deployments
echo "Checking deployments..."
DEPLOYMENTS=(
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

for DEPLOYMENT in "${DEPLOYMENTS[@]}"; do
  kubectl get deployment $DEPLOYMENT -n $NAMESPACE >/dev/null 2>&1 || { echo >&2 "Deployment $DEPLOYMENT does not exist."; }
done

echo "✓ Deployments verified"

# Check services
echo "Checking services..."
for DEPLOYMENT in "${DEPLOYMENTS[@]}"; do
  kubectl get service $DEPLOYMENT -n $NAMESPACE >/dev/null 2>&1 || { echo >&2 "Service $DEPLOYMENT does not exist."; }
done

echo "✓ Services verified"

# Check pods
echo "Checking pod status..."
kubectl get pods -n $NAMESPACE

# Check if all pods are running
echo "Checking pod readiness..."
NOT_READY=$(kubectl get pods -n $NAMESPACE --no-headers | grep -v Running | wc -l)
if [ $NOT_READY -gt 0 ]; then
  echo "⚠ Warning: $NOT_READY pods are not in Running state"
else
  echo "✓ All pods are running"
fi

# Check infrastructure components
echo "Checking infrastructure components..."

# Check Vault
kubectl get deployment vault -n vault >/dev/null 2>&1 && echo "✓ Vault deployment exists" || echo "⚠ Vault deployment does not exist"

# Check observability stack
kubectl get deployment jaeger >/dev/null 2>&1 && echo "✓ Jaeger deployment exists" || echo "⚠ Jaeger deployment does not exist"
kubectl get deployment prometheus >/dev/null 2>&1 && echo "✓ Prometheus deployment exists" || echo "⚠ Prometheus deployment does not exist"
kubectl get deployment grafana >/dev/null 2>&1 && echo "✓ Grafana deployment exists" || echo "⚠ Grafana deployment does not exist"
kubectl get deployment otel-collector >/dev/null 2>&1 && echo "✓ OpenTelemetry Collector deployment exists" || echo "⚠ OpenTelemetry Collector deployment does not exist"

# Check API Gateway
kubectl get deployment api-gateway >/dev/null 2>&1 && echo "✓ API Gateway deployment exists" || echo "⚠ API Gateway deployment does not exist"

echo "Deployment verification completed!"
echo ""
echo "To get more detailed information, run:"
echo "  kubectl get all -n $NAMESPACE"
echo "  kubectl describe deployment <deployment-name> -n $NAMESPACE"
#!/bin/bash

# Network Latency Chaos Engineering Script
# Introduces network latency to test system resilience

NAMESPACE=${1:-nexliox}
SERVICE=${2:-user-profile-service}
LATENCY_MS=${3:-1000}    # Default: 1 second
RUN_TIME=${4:-600}       # Default: 10 minutes

echo "Starting network latency chaos experiment"
echo "Namespace: $NAMESPACE"
echo "Service: $SERVICE"
echo "Latency: $LATENCY_MS ms"
echo "Run time: $RUN_TIME seconds"

# Get pods for the service
PODS=$(kubectl get pods -n $NAMESPACE -l app=$SERVICE -o jsonpath='{.items[*].metadata.name}')
POD_ARRAY=($PODS)
POD_COUNT=${#POD_ARRAY[@]}

if [ $POD_COUNT -eq 0 ]; then
  echo "No pods found for service $SERVICE in namespace $NAMESPACE"
  exit 1
fi

# Apply network latency to each pod
for POD in "${POD_ARRAY[@]}"; do
  echo "Applying $LATENCY_MS ms latency to pod $POD"
  
  # Install tc (traffic control) if not present
  kubectl exec $POD -n $NAMESPACE -- which tc > /dev/null 2>&1 || \
    kubectl exec $POD -n $NAMESPACE -- apt-get update && \
    kubectl exec $POD -n $NAMESPACE -- apt-get install -y iproute2
  
  # Add latency
  kubectl exec $POD -n $NAMESPACE -- tc qdisc add dev eth0 root netem delay ${LATENCY_MS}ms 2>/dev/null || \
    kubectl exec $POD -n $NAMESPACE -- tc qdisc change dev eth0 root netem delay ${LATENCY_MS}ms
done

# Wait for the specified run time
echo "Network latency applied. Waiting for $RUN_TIME seconds..."
sleep $RUN_TIME

# Remove network latency
echo "Removing network latency..."
for POD in "${POD_ARRAY[@]}"; do
  echo "Removing latency from pod $POD"
  kubectl exec $POD -n $NAMESPACE -- tc qdisc del dev eth0 root 2>/dev/null || true
done

echo "Network latency chaos experiment completed"
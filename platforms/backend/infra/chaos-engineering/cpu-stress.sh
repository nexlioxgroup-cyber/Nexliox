#!/bin/bash

# CPU Stress Chaos Engineering Script
# Stresses CPU to test system performance under load

NAMESPACE=${1:-nexliox}
SERVICE=${2:-user-profile-service}
CPU_PERCENT=${3:-80}     # Default: 80% CPU usage
RUN_TIME=${4:-600}       # Default: 10 minutes

echo "Starting CPU stress chaos experiment"
echo "Namespace: $NAMESPACE"
echo "Service: $SERVICE"
echo "CPU stress: $CPU_PERCENT%"
echo "Run time: $RUN_TIME seconds"

# Get pods for the service
PODS=$(kubectl get pods -n $NAMESPACE -l app=$SERVICE -o jsonpath='{.items[*].metadata.name}')
POD_ARRAY=($PODS)
POD_COUNT=${#POD_ARRAY[@]}

if [ $POD_COUNT -eq 0 ]; then
  echo "No pods found for service $SERVICE in namespace $NAMESPACE"
  exit 1
fi

# Install stress-ng if not present
for POD in "${POD_ARRAY[@]}"; do
  echo "Installing stress-ng on pod $POD"
  kubectl exec $POD -n $NAMESPACE -- which stress-ng > /dev/null 2>&1 || \
    (kubectl exec $POD -n $NAMESPACE -- apt-get update && \
     kubectl exec $POD -n $NAMESPACE -- apt-get install -y stress-ng)
done

# Apply CPU stress to each pod
for POD in "${POD_ARRAY[@]}"; do
  echo "Applying $CPU_PERCENT% CPU stress to pod $POD"
  
  # Calculate number of workers based on CPU cores
  CPU_CORES=$(kubectl exec $POD -n $NAMESPACE -- nproc)
  WORKERS=$((CPU_CORES * CPU_PERCENT / 100))
  
  if [ $WORKERS -lt 1 ]; then
    WORKERS=1
  fi
  
  # Start stress in background
  kubectl exec $POD -n $NAMESPACE -- stress-ng --cpu $WORKERS --timeout ${RUN_TIME}s &
done

echo "CPU stress applied. Waiting for $RUN_TIME seconds..."
sleep $RUN_TIME

echo "CPU stress chaos experiment completed"
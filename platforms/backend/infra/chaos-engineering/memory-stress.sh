#!/bin/bash

# Memory Stress Chaos Engineering Script
# Stresses memory to test system performance under load

NAMESPACE=${1:-nexliox}
SERVICE=${2:-user-profile-service}
MEMORY_PERCENT=${3:-80}  # Default: 80% memory usage
RUN_TIME=${4:-600}       # Default: 10 minutes

echo "Starting memory stress chaos experiment"
echo "Namespace: $NAMESPACE"
echo "Service: $SERVICE"
echo "Memory stress: $MEMORY_PERCENT%"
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

# Apply memory stress to each pod
for POD in "${POD_ARRAY[@]}"; do
  echo "Applying $MEMORY_PERCENT% memory stress to pod $POD"
  
  # Get total memory in MB
  TOTAL_MEM=$(kubectl exec $POD -n $NAMESPACE -- cat /proc/meminfo | grep MemTotal | awk '{print $2}' | xargs -I {} echo "scale=0; {}/1024" | bc)
  STRESS_MEM=$((TOTAL_MEM * MEMORY_PERCENT / 100))
  
  # Start stress in background
  kubectl exec $POD -n $NAMESPACE -- stress-ng --vm 1 --vm-bytes ${STRESS_MEM}M --timeout ${RUN_TIME}s &
done

echo "Memory stress applied. Waiting for $RUN_TIME seconds..."
sleep $RUN_TIME

echo "Memory stress chaos experiment completed"
#!/bin/bash

# Disk Fill Chaos Engineering Script
# Fills disk space to test system behavior under low disk conditions

NAMESPACE=${1:-nexliox}
SERVICE=${2:-user-profile-service}
DISK_PERCENT=${3:-80}    # Default: 80% disk usage
RUN_TIME=${4:-600}       # Default: 10 minutes

echo "Starting disk fill chaos experiment"
echo "Namespace: $NAMESPACE"
echo "Service: $SERVICE"
echo "Disk fill: $DISK_PERCENT%"
echo "Run time: $RUN_TIME seconds"

# Get pods for the service
PODS=$(kubectl get pods -n $NAMESPACE -l app=$SERVICE -o jsonpath='{.items[*].metadata.name}')
POD_ARRAY=($PODS)
POD_COUNT=${#POD_ARRAY[@]}

if [ $POD_COUNT -eq 0 ]; then
  echo "No pods found for service $SERVICE in namespace $NAMESPACE"
  exit 1
fi

# Apply disk fill to each pod
for POD in "${POD_ARRAY[@]}"; do
  echo "Filling $DISK_PERCENT% of disk space on pod $POD"
  
  # Get available disk space
  AVAILABLE_SPACE=$(kubectl exec $POD -n $NAMESPACE -- df / | tail -1 | awk '{print $4}' | sed 's/[A-Za-z]*//g')
  FILL_SPACE=$((AVAILABLE_SPACE * DISK_PERCENT / 100))
  
  # Create a file to fill disk space (in KB)
  kubectl exec $POD -n $NAMESPACE -- dd if=/dev/zero of=/tmp/chaos-fill bs=1K count=${FILL_SPACE} &
done

echo "Disk fill applied. Waiting for $RUN_TIME seconds..."
sleep $RUN_TIME

# Clean up disk fill files
echo "Cleaning up disk fill files..."
for POD in "${POD_ARRAY[@]}"; do
  echo "Cleaning up disk fill on pod $POD"
  kubectl exec $POD -n $NAMESPACE -- rm -f /tmp/chaos-fill 2>/dev/null || true
done

echo "Disk fill chaos experiment completed"
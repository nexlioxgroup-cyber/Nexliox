#!/bin/bash

# Pod Killer Chaos Engineering Script
# Randomly kills pods to test resilience

NAMESPACE=${1:-nexliox}
KILL_INTERVAL=${2:-300}  # Default: 5 minutes
RUN_TIME=${3:-3600}      # Default: 1 hour

echo "Starting pod killer chaos experiment"
echo "Namespace: $NAMESPACE"
echo "Kill interval: $KILL_INTERVAL seconds"
echo "Run time: $RUN_TIME seconds"

END_TIME=$(($(date +%s) + RUN_TIME))

while [ $(date +%s) -lt $END_TIME ]; do
  # Get a random pod
  PODS=$(kubectl get pods -n $NAMESPACE -o jsonpath='{.items[*].metadata.name}')
  POD_ARRAY=($PODS)
  POD_COUNT=${#POD_ARRAY[@]}
  
  if [ $POD_COUNT -gt 0 ]; then
    RANDOM_INDEX=$((RANDOM % POD_COUNT))
    POD_TO_KILL=${POD_ARRAY[$RANDOM_INDEX]}
    
    echo "Killing pod: $POD_TO_KILL"
    kubectl delete pod $POD_TO_KILL -n $NAMESPACE
    
    # Wait for pod to be recreated
    echo "Waiting for pod to be recreated..."
    sleep 60
    
    # Verify pod is running
    POD_STATUS=$(kubectl get pod $POD_TO_KILL -n $NAMESPACE -o jsonpath='{.status.phase}' 2>/dev/null || echo "Terminated")
    if [ "$POD_STATUS" == "Running" ]; then
      echo "Pod $POD_TO_KILL is running again"
    else
      echo "Warning: Pod $POD_TO_KILL is not running (status: $POD_STATUS)"
    fi
  else
    echo "No pods found in namespace $NAMESPACE"
  fi
  
  echo "Sleeping for $KILL_INTERVAL seconds..."
  sleep $KILL_INTERVAL
done

echo "Chaos experiment completed"
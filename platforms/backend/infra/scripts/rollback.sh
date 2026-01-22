#!/bin/bash

# Rollback Script for Nexliox Services
# Usage: ./rollback.sh <service-name>

SERVICE_NAME=$1

if [ -z "$SERVICE_NAME" ]; then
  echo "Usage: $0 <service-name>"
  echo "Example: $0 user-profile"
  exit 1
fi

echo "Starting rollback for $SERVICE_NAME"

# Determine current production color
CURRENT_COLOR=$(kubectl get service $SERVICE_NAME -o jsonpath='{.spec.selector.version}')
if [ "$CURRENT_COLOR" == "blue" ]; then
  ROLLBACK_COLOR="green"
else
  ROLLBACK_COLOR="blue"
fi

echo "Current production: $CURRENT_COLOR"
echo "Rolling back to: $ROLLBACK_COLOR"

# Validate that rollback deployment exists and is scaled up
REPLICA_COUNT=$(kubectl get deployment ${SERVICE_NAME}-${ROLLBACK_COLOR} -o jsonpath='{.spec.replicas}')
if [ "$REPLICA_COUNT" -eq 0 ]; then
  echo "Rollback deployment is scaled down. Scaling up..."
  kubectl scale deployment ${SERVICE_NAME}-${ROLLBACK_COLOR} --replicas=3
  kubectl rollout status deployment/${SERVICE_NAME}-${ROLLBACK_COLOR}
fi

# Switch traffic back to rollback deployment
echo "Switching traffic to $ROLLBACK_COLOR deployment..."
kubectl patch service $SERVICE_NAME -p "{\"spec\":{\"selector\":{\"version\":\"$ROLLBACK_COLOR\"}}}"

# Wait a bit to ensure traffic has shifted
sleep 30

# Validate that the rollback deployment is serving traffic correctly
echo "Validating rollback deployment..."
# This is a placeholder - in a real implementation, you would run validation tests

# Scale down failed deployment
echo "Scaling down failed $CURRENT_COLOR deployment..."
kubectl scale deployment ${SERVICE_NAME}-${CURRENT_COLOR} --replicas=0

echo "Rollback completed successfully!"
echo "New production: $ROLLBACK_COLOR"
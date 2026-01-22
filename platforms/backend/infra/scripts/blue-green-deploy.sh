#!/bin/bash

# Blue/Green Deployment Script for Nexliox Services
# Usage: ./blue-green-deploy.sh <service-name> <new-image-tag>

SERVICE_NAME=$1
NEW_IMAGE_TAG=$2

if [ -z "$SERVICE_NAME" ] || [ -z "$NEW_IMAGE_TAG" ]; then
  echo "Usage: $0 <service-name> <new-image-tag>"
  echo "Example: $0 user-profile v1.2.3"
  exit 1
fi

echo "Starting blue/green deployment for $SERVICE_NAME with image tag $NEW_IMAGE_TAG"

# Determine current production color
CURRENT_COLOR=$(kubectl get service $SERVICE_NAME -o jsonpath='{.spec.selector.version}')
if [ "$CURRENT_COLOR" == "blue" ]; then
  NEW_COLOR="green"
  OLD_COLOR="blue"
else
  NEW_COLOR="blue"
  OLD_COLOR="green"
fi

echo "Current production: $CURRENT_COLOR"
echo "Deploying to: $NEW_COLOR"

# Deploy new version to the non-production environment
kubectl patch deployment ${SERVICE_NAME}-${NEW_COLOR} -p "{\"spec\":{\"template\":{\"spec\":{\"containers\":[{\"name\":\"${SERVICE_NAME}\",\"image\":\"nexliox/${SERVICE_NAME}:${NEW_IMAGE_TAG}\"}]}}}}"

# Wait for new deployment to be ready
echo "Waiting for ${SERVICE_NAME}-${NEW_COLOR} deployment to be ready..."
kubectl rollout status deployment/${SERVICE_NAME}-${NEW_COLOR}

# Run health checks on the new deployment
echo "Running health checks on new deployment..."
# This is a placeholder - in a real implementation, you would run actual health checks
# curl -f http://$SERVICE_NAME-$NEW_COLOR/health || { echo "Health check failed"; exit 1; }

# Switch traffic to new deployment
echo "Switching traffic to $NEW_COLOR deployment..."
kubectl patch service $SERVICE_NAME -p "{\"spec\":{\"selector\":{\"version\":\"$NEW_COLOR\"}}}"

# Wait a bit to ensure traffic has shifted
sleep 30

# Validate that the new deployment is serving traffic correctly
echo "Validating new deployment..."
# This is a placeholder - in a real implementation, you would run validation tests

# Scale down old deployment after successful switch
echo "Scaling down old $OLD_COLOR deployment..."
kubectl scale deployment ${SERVICE_NAME}-${OLD_COLOR} --replicas=0

echo "Blue/Green deployment completed successfully!"
echo "New production: $NEW_COLOR"
echo "Old deployment ($OLD_COLOR) scaled down but kept for rollback purposes"
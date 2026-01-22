#!/bin/bash

# Chaos Engineering Orchestration Script
# Runs multiple chaos experiments in sequence

NAMESPACE=${1:-nexliox}
EXPERIMENTS_FILE=${2:-experiments.txt}

echo "Starting chaos engineering orchestration"
echo "Namespace: $NAMESPACE"
echo "Experiments file: $EXPERIMENTS_FILE"

# Default experiments if file doesn't exist
if [ ! -f "$EXPERIMENTS_FILE" ]; then
  echo "Creating default experiments file"
  cat > $EXPERIMENTS_FILE << EOF
# Chaos Engineering Experiments
# Format: script_name service_name parameter1 parameter2

pod-killer.sh user-profile-service 300 1800
network-latency.sh payments-service 1000 600
cpu-stress.sh social-feed-service 80 600
memory-stress.sh video-service 80 600
disk-fill.sh auth-service 80 600
EOF
fi

# Read and execute experiments
while IFS= read -r line; do
  # Skip comments and empty lines
  if [[ $line =~ ^#.*$ ]] || [[ -z $line ]]; then
    continue
  fi
  
  # Parse the line
  read -r SCRIPT SERVICE PARAM1 PARAM2 <<< "$line"
  
  # Check if script exists
  if [ ! -f "$SCRIPT" ]; then
    echo "Warning: Script $SCRIPT not found, skipping..."
    continue
  fi
  
  echo "Running experiment: $SCRIPT $SERVICE $PARAM1 $PARAM2"
  
  # Make script executable
  chmod +x $SCRIPT
  
  # Run the experiment
  ./$SCRIPT $NAMESPACE $SERVICE $PARAM1 $PARAM2
  
  # Wait between experiments
  echo "Waiting 60 seconds before next experiment..."
  sleep 60
done < $EXPERIMENTS_FILE

echo "Chaos engineering orchestration completed"
#!/bin/bash

# Local development stack script

set -e

echo "Starting local development stack for Search & Discovery Service..."

# Check if docker is available
if ! command -v docker &> /dev/null
then
    echo "Docker is not installed. Please install Docker to run the local stack."
    exit 1
fi

# Create docker network if it doesn't exist
docker network create nexliox-local || true

# Start PostgreSQL
echo "Starting PostgreSQL..."
docker run -d \
  --name search-discovery-postgres \
  --network nexliox-local \
  -e POSTGRES_DB=search_discovery \
  -e POSTGRES_USER=search_discovery \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  postgres:15

# Start Redis
echo "Starting Redis..."
docker run -d \
  --name search-discovery-redis \
  --network nexliox-local \
  -p 6379:6379 \
  redis:7

# Start Elasticsearch
echo "Starting Elasticsearch..."
docker run -d \
  --name search-discovery-elasticsearch \
  --network nexliox-local \
  -e "discovery.type=single-node" \
  -e "xpack.security.enabled=false" \
  -p 9200:9200 \
  -p 9300:9300 \
  docker.elastic.co/elasticsearch/elasticsearch:8.11.0

# Start Kafka
echo "Starting Kafka..."
docker run -d \
  --name search-discovery-kafka \
  --network nexliox-local \
  -e KAFKA_CFG_PROCESS_ROLES=broker \
  -e KAFKA_CFG_CONTROLLER_QUORUM_VOTERS=1@localhost:9093 \
  -e KAFKA_CFG_LISTENERS=PLAINTEXT://:9092,CONTROLLER://:9093 \
  -e KAFKA_CFG_ADVERTISED_LISTENERS=PLAINTEXT://localhost:9092 \
  -e KAFKA_CFG_CONTROLLER_LISTENER_NAMES=CONTROLLER \
  -e KAFKA_CFG_LISTENER_SECURITY_PROTOCOL_MAP=CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT \
  -e KAFKA_CFG_OFFSETS_TOPIC_REPLICATION_FACTOR=1 \
  -e KAFKA_CFG_TRANSACTION_STATE_LOG_REPLICATION_FACTOR=1 \
  -e KAFKA_CFG_TRANSACTION_STATE_LOG_MIN_ISR=1 \
  -p 9092:9092 \
  bitnami/kafka:3.6

echo "Local development stack started successfully!"
echo ""
echo "Services running:"
echo "  - PostgreSQL: localhost:5432"
echo "  - Redis: localhost:6379"
echo "  - Elasticsearch: localhost:9200"
echo "  - Kafka: localhost:9092"
echo ""
echo "To stop the stack, run: npm run local:stop"
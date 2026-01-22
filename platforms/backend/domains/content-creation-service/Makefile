# Makefile for Content Creation Service

# Variables
SERVICE_NAME = content-creation-service
DOCKER_IMAGE = nexliox/$(SERVICE_NAME)
DOCKER_TAG = latest

# Default target
.PHONY: help
help: ## Show this help
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

.PHONY: install
install: ## Install dependencies
	npm ci

.PHONY: dev
dev: ## Run in development mode
	npm run dev

.PHONY: build
build: ## Build the service
	npm run build

.PHONY: test
test: ## Run tests
	npm test

.PHONY: test-watch
test-watch: ## Run tests in watch mode
	npm run test:watch

.PHONY: test-coverage
test-coverage: ## Run tests with coverage
	npm run test:coverage

.PHONY: lint
lint: ## Run linter
	npm run lint

.PHONY: format
format: ## Format code
	npm run format

.PHONY: start
start: ## Start the service
	npm start

.PHONY: docker-build
docker-build: ## Build Docker image
	docker build -t $(DOCKER_IMAGE):$(DOCKER_TAG) .

.PHONY: docker-run
docker-run: ## Run Docker container
	docker run -p 3000:3000 $(DOCKER_IMAGE):$(DOCKER_TAG)

.PHONY: clean
clean: ## Clean build artifacts
	rm -rf dist node_modules

.PHONY: validate-env
validate-env: ## Validate environment variables
	node dist/scripts/validate-env.js

.PHONY: migrate
migrate: ## Run database migrations
	node dist/scripts/migrate.js

.PHONY: seed
seed: ## Seed database with test data
	node dist/scripts/seed.js
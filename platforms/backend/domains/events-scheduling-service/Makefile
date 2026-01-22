# Makefile for Events & Scheduling Service

# Variables
SERVICE_NAME = events-scheduling-service
DOCKER_IMAGE = nexliox/$(SERVICE_NAME)
DOCKER_TAG = latest

# Default target
.PHONY: help
help: ## Show this help
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

.PHONY: install
install: ## Install dependencies
	npm install

.PHONY: build
build: ## Build the service
	npm run build

.PHONY: dev
dev: ## Run the service in development mode
	npm run dev

.PHONY: start
start: ## Start the service in production mode
	npm start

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

.PHONY: migrate
migrate: ## Run database migrations
	npm run migrate

.PHONY: docker-build
docker-build: ## Build Docker image
	docker build -t $(DOCKER_IMAGE):$(DOCKER_TAG) .

.PHONY: docker-run
docker-run: ## Run Docker container
	docker run -p 3000:3000 $(DOCKER_IMAGE):$(DOCKER_TAG)

.PHONY: docker-push
docker-push: ## Push Docker image to registry
	docker push $(DOCKER_IMAGE):$(DOCKER_TAG)

.PHONY: validate-config
validate-config: ## Validate service configuration
	node dist/scripts/validate-config.js

.PHONY: smoke-test
smoke-test: ## Run smoke tests
	./scripts/smoke.sh

.PHONY: clean
clean: ## Clean build artifacts
	rm -rf dist coverage .nyc_output

.PHONY: clean-all
clean-all: ## Clean all artifacts including node_modules
	rm -rf dist coverage .nyc_output node_modules
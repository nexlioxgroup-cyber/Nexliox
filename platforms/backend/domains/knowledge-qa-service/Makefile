# Makefile for Knowledge & Q/A Service

# Variables
SERVICE_NAME := knowledge-qa-service
DOCKER_IMAGE := nexliox/$(SERVICE_NAME)
DOCKER_TAG := latest

# Default target
.PHONY: help
help: ## Show this help
	@awk 'BEGIN {FS = ":.*##"; printf "\nUsage:\n  make \033[36m<target>\033[0m\n\nTargets:\n"} /^[a-zA-Z_-]+:.*?##/ { printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2 }' $(MAKEFILE_LIST)

# Development targets
.PHONY: dev
dev: ## Start development server
	npm run dev

.PHONY: build
build: ## Build the application
	npm run build

.PHONY: start
start: ## Start the built application
	npm start

# Testing targets
.PHONY: test
test: ## Run tests
	npm test

.PHONY: test-watch
test-watch: ## Run tests in watch mode
	npm run test:watch

.PHONY: test-coverage
test-coverage: ## Run tests with coverage
	npm run test:coverage

# Linting targets
.PHONY: lint
lint: ## Lint the code
	npm run lint

.PHONY: lint-fix
lint-fix: ## Fix linting issues
	npm run lint:fix

# Database targets
.PHONY: migrate
migrate: ## Run database migrations
	npm run migrate

.PHONY: validate-config
validate-config: ## Validate configuration
	npm run validate-config

# Docker targets
.PHONY: docker-build
docker-build: ## Build Docker image
	docker build -t $(DOCKER_IMAGE):$(DOCKER_TAG) .

.PHONY: docker-run
docker-run: ## Run Docker container
	docker run -p 3000:3000 $(DOCKER_IMAGE):$(DOCKER_TAG)

.PHONY: docker-push
docker-push: ## Push Docker image
	docker push $(DOCKER_IMAGE):$(DOCKER_TAG)

# Cleanup targets
.PHONY: clean
clean: ## Clean build artifacts
	rm -rf dist/
	rm -rf node_modules/
	npm install

# Smoke test
.PHONY: smoke
smoke: ## Run smoke tests
	./scripts/smoke.sh

# Security scan
.PHONY: scan
scan: ## Run security scan
	npm audit
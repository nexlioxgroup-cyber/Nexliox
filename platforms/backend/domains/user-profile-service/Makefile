# Makefile for User Profile Service

# Variables
SERVICE_NAME = user-profile
PORT = 3001
DOCKER_IMAGE = nexliox/$(SERVICE_NAME)

# Default target
.PHONY: help
help: ## Show this help
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

.PHONY: setup
setup: ## Install dependencies, bootstrap envs, pre-commit hooks
	npm install
	# Add any additional setup commands here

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
start: ## Run the service in production mode
	npm start

.PHONY: test
test: ## Run all tests
	npm test

.PHONY: test-unit
test-unit: ## Run unit tests
	npm run test:unit

.PHONY: test-int
test-int: ## Run integration tests
	npm run test:integration

.PHONY: test-contract
test-contract: ## Validate against OpenAPI
	npm run test:contract

.PHONY: test-e2e
test-e2e: ## Execute end-to-end tests
	npm run test:e2e

.PHONY: lint
lint: ## Run linter and formatters; fail on warnings
	npm run lint

.PHONY: format
format: ## Format code
	npm run format

.PHONY: security
security: ## Static analysis, dependency audit, container scan
	# Add security scanning commands here
	echo "Running security checks..."

.PHONY: migrate
migrate: ## Run database migrations
	npm run migrate

.PHONY: docker-build
docker-build: ## Build Docker image
	docker build -t $(DOCKER_IMAGE) .

.PHONY: docker-run
docker-run: ## Run Docker container
	docker run -p $(PORT):$(PORT) $(DOCKER_IMAGE)

.PHONY: run
run: ## Start service locally with standard ports and health checks
	npm run dev

.PHONY: docs
docs: ## Generate API and developer docs
	# Add documentation generation commands here
	echo "Generating documentation..."

.PHONY: sbom
sbom: ## Generate SBOM
	# Add SBOM generation commands here
	echo "Generating Software Bill of Materials..."

.PHONY: clean
clean: ## Clean build artifacts
	rm -rf dist node_modules

.PHONY: validate-env
validate-env: ## Validate environment variables
	node dist/scripts/validate-config.js

.PHONY: smoke
smoke: ## Run smoke tests
	./scripts/smoke.sh
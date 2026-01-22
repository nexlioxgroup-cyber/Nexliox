# Video Service Makefile

# Variables
NAME = video-service
PORT = 3003

# Default target
.PHONY: help
help:
	@echo "Video Service Makefile"
	@echo "Usage:"
	@echo "  make build         - Build the service"
	@echo "  make start         - Start the service"
	@echo "  make dev           - Start the service in development mode"
	@echo "  make test          - Run all tests"
	@echo "  make test-unit     - Run unit tests"
	@echo "  make test-int      - Run integration tests"
	@echo "  make test-e2e      - Run end-to-end tests"
	@echo "  make test-load     - Run load tests"
	@echo "  make lint          - Run linter"
	@echo "  make migrate       - Run database migrations"
	@echo "  make validate      - Validate configuration"
	@echo "  make validate-sec  - Validate security"
	@echo "  make docker-build  - Build Docker image"
	@echo "  make docker-run    - Run Docker container"
	@echo "  make clean         - Clean build artifacts"

# Build targets
.PHONY: build
build:
	npm run build

.PHONY: start
start:
	npm start

.PHONY: dev
dev:
	npm run dev

# Test targets
.PHONY: test
test:
	npm test

.PHONY: test-unit
test-unit:
	npm run test:unit

.PHONY: test-int
test-int:
	npm run test:integration

.PHONY: test-e2e
test-e2e:
	npm run test:e2e

.PHONY: test-load
test-load:
	npm run test:load

.PHONY: lint
lint:
	npm run lint

.PHONY: migrate
migrate:
	npm run migrate

.PHONY: validate
validate:
	npm run validate

.PHONY: validate-sec
validate-sec:
	npm run validate:security

# Docker targets
.PHONY: docker-build
docker-build:
	docker build -t nexliox/$(NAME) .

.PHONY: docker-run
docker-run:
	docker run -p $(PORT):$(PORT) --env-file .env nexliox/$(NAME)

# Clean targets
.PHONY: clean
clean:
	rm -rf dist/
	rm -rf node_modules/
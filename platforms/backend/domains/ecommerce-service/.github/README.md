# GitHub Configuration for Ecommerce Service

This directory contains GitHub-specific configurations for the Ecommerce Service, including:

## Workflows

### CI Workflow (`.github/workflows/ci.yml`)
- Runs on pushes and pull requests to `main` and `develop` branches
- Performs dependency installation, linting, testing, and building
- Executes security audits and SAST scanning
- Builds and tests the Docker image

### CD Workflow (`.github/workflows/cd.yml`)
- Deploys to production when changes are pushed to `main` branch
- Builds and pushes Docker image to container registry
- Deploys to Kubernetes cluster
- Performs health checks and rollback procedures if needed

## Configuration Files

### `.env.sample`
- Contains all environment variables required for the service
- Provides documentation for each configuration option
- Should be copied to `.env` and filled with actual values

## Best Practices

- Always use relative paths based on the service directory
- Follow the 12-factor app methodology for configuration
- Include security scanning in CI pipelines
- Use semantic versioning for Docker image tagging
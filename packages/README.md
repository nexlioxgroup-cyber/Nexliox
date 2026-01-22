# Shared Packages

This directory contains shared packages used across the Nexliox platform.

## Packages

### Core Libraries

- **auth** - Authentication and authorization utilities
- **cache** - Distributed caching service (Redis)
- **config** - Configuration management
- **error-handler** - Centralized error handling
- **eventbus** - Event-driven communication
- **logger** - Structured logging service
- **middleware** - Common middleware functions
- **rate-limiter** - Rate limiting and throttling
- **storage** - File storage abstractions
- **tracing** - Distributed tracing (OpenTelemetry)
- **types** - Shared TypeScript types and interfaces
- **utils** - Common utility functions

### Security & Services

- **shared-security** - Security utilities (JWT, encryption)
- **shared-services** - Base service classes

### SDK

- **sdk** - Auto-generated client SDKs for all microservices

## Usage

All packages are published to the internal registry and can be imported:

```typescript
import { Logger } from '@nexliox/logger';
import { CacheService } from '@nexliox/cache';
import { JWTService } from '@nexliox/shared-security';
```

## Development

Each package has its own:
- `package.json` - Dependencies and scripts
- `tsconfig.json` - TypeScript configuration
- `src/` - Source code
- `README.md` - Package documentation

### Building Packages

```bash
# Build all packages
pnpm run build

# Build specific package
cd packages/shared/<package-name>
pnpm run build
```

### Testing

```bash
# Test all packages
pnpm run test

# Test specific package
cd packages/shared/<package-name>
pnpm run test
```

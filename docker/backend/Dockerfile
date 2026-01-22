# Backend Dockerfile - Multi-stage build for production optimization
FROM node:25-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY nexliox-backend/package*.json ./nexliox-backend/

# Install dependencies
RUN npm ci && cd nexliox-backend && npm ci

# Copy source code
COPY nexliox-backend/ ./nexliox-backend/

# Build application
WORKDIR /app/nexliox-backend
RUN npm run build

# Production stage
FROM node:25-alpine

WORKDIR /app

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Copy package files
COPY --from=builder /app/nexliox-backend/package*.json ./

# Install production dependencies only
RUN npm ci --only=production

# Copy built application
COPY --from=builder /app/nexliox-backend/dist ./dist
COPY --from=builder /app/nexliox-backend/src ./src

# Create non-root user
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001
USER nodejs

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Expose port
EXPOSE 3000

# Use dumb-init to handle signals
ENTRYPOINT ["dumb-init", "--"]

# Start application
CMD ["node", "dist/main.js"]

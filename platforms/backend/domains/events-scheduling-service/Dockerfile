# Multi-stage Dockerfile for Events & Scheduling Service

# Build stage
FROM node:18-alpine AS builder

# Add non-root user in builder stage
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies with security considerations
RUN npm ci --only=production && \
    npm cache clean --force

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Remove development dependencies
RUN npm prune --production

# Production stage
FROM node:18-alpine AS production

# Add security updates
RUN apk update && apk upgrade && apk add --no-cache ca-certificates

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies only with security considerations
RUN npm ci --only=production && \
    npm cache clean --force && \
    # Remove npm since we don't need it at runtime
    npm remove -g npm

# Copy built application with proper ownership
COPY --from=builder --chown=nextjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nextjs:nodejs /app/migrations ./migrations
COPY --from=builder --chown=nextjs:nodejs /app/scripts ./scripts
COPY --from=builder --chown=nextjs:nodejs /app/healthcheck.js ./healthcheck.js
COPY --from=builder --chown=nextjs:nodejs /app/api ./api
COPY --from=builder --chown=nextjs:nodejs /app/config ./config

# Set proper permissions
RUN chmod +x ./healthcheck.js

# Change to non-root user
USER nextjs

# Expose port
EXPOSE 3000

# Add security labels
LABEL org.opencontainers.image.authors="Nexliox Security Team" \
      org.opencontainers.image.source="https://github.com/nexliox/events-scheduling-service" \
      org.opencontainers.image.vendor="Nexliox" \
      org.opencontainers.image.licenses="MIT" \
      org.opencontainers.image.title="Events & Scheduling Service" \
      org.opencontainers.image.description="Nexliox Events & Scheduling Service"

# Health check with timeout
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node healthcheck.js

# Start the application
CMD ["node", "dist/main.js"]
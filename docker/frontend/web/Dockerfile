# Web Frontend Dockerfile - Next.js production build
FROM node:20-alpine AS deps

WORKDIR /app

# Install dependencies
COPY nexliox-frontend/web/package*.json ./
RUN npm ci

# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

COPY nexliox-frontend/web/package*.json ./
COPY --from=deps /app/node_modules ./node_modules
COPY nexliox-frontend/web/ .

# Build Next.js application
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

RUN apk add --no-cache dumb-init curl

# Copy package files
COPY nexliox-frontend/web/package*.json ./

# Install production dependencies only
RUN npm ci --only=production

# Copy public files
COPY nexliox-frontend/web/public ./public

# Copy built application
COPY --from=builder /app/.next ./.next

# Create non-root user
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001
USER nodejs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000 || exit 1

ENTRYPOINT ["dumb-init", "--"]

# Start Next.js in production mode
CMD ["npm", "start"]

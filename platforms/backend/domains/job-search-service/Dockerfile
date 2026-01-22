# Multi-stage build
# Stage 1: Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy package files
COPY package*.json ./
COPY pnpm-lock.yaml ./
COPY tsconfig.json ./

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source code
COPY src ./src
COPY api ./api
COPY config ./config

# Build TypeScript
RUN pnpm build

# Stage 2: Production stage
FROM node:18-alpine AS production

WORKDIR /app

# Install pnpm and build tools for native modules
RUN apk add --no-cache libc6-compat python3 make g++ && npm install -g pnpm

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

# Copy package files
COPY package*.json ./
COPY pnpm-lock.yaml ./

# Install production dependencies only
RUN pnpm install --frozen-lockfile --prod

# Copy built files from builder stage
COPY --from=builder --chown=nextjs:nodejs /app/dist ./dist

# Copy other necessary files
COPY --from=builder --chown=nextjs:nodejs /app/api ./api
COPY --from=builder --chown=nextjs:nodejs /app/config ./config

# Create directories for logs and temp files
RUN mkdir -p /var/log/nexliox

# Switch to non-root user
USER nextjs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (res) => {if (res.statusCode !== 200) process.exit(1)})"

# Start the application
CMD ["pnpm", "start"]
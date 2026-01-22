# Multi-stage Dockerfile for Flutter mobile app
FROM cirrusci/flutter:3.19.0 AS builder

WORKDIR /app

# Copy pubspec files
COPY pubspec.* ./

# Get dependencies
RUN flutter pub get

# Copy source code
COPY . .

# Build APK
RUN flutter build apk --release

# Production stage
FROM alpine:latest

# Install dependencies
RUN apk add --no-cache bash

# Copy APK from builder stage
COPY --from=builder /app/build/app/outputs/flutter-apk/app-release.apk /app/app-release.apk

# Expose port (if needed for serving the APK)
EXPOSE 80

# Command to serve the APK
CMD ["bash", "-c", "echo 'APK is available at /app/app-release.apk' && tail -f /dev/null"]
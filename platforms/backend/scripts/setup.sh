#!/bin/bash

# Nexliox Platform Setup Script
# This script initializes the development environment for the Nexliox platform

set -e  # Exit on any error

echo "🚀 Starting Nexliox Platform Setup..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✓${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}!${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

# Check if running on Windows
IS_WINDOWS=false
if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    IS_WINDOWS=true
fi

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo "🔍 Checking prerequisites..."

if ! command_exists node; then
    print_error "Node.js is not installed. Please install Node.js v18 or higher."
    exit 1
fi

if ! command_exists npm; then
    print_error "npm is not installed. Please install Node.js which includes npm."
    exit 1
fi

if ! command_exists docker; then
    print_warning "Docker is not installed. Some features may not work correctly."
fi

print_status "Prerequisites check passed"

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd /workspace/nexliox-backend

# Install root dependencies
if [ -f "package.json" ]; then
    npm install
    print_status "Installed root dependencies"
fi

# Install package dependencies
for package in packages/*/; do
    if [ -d "$package" ] && [ -f "${package}package.json" ]; then
        cd "$package"
        npm install
        print_status "Installed dependencies for $(basename $package)"
        cd ../..
    fi
done

# Install domain service dependencies
for domain in domains/*/; do
    if [ -d "$domain" ] && [ -f "${domain}package.json" ]; then
        cd "$domain"
        npm install
        print_status "Installed dependencies for $(basename $domain)"
        cd ../..
    fi
done

print_status "Backend dependencies installed"

# Install frontend dependencies
echo "🖥️  Installing frontend dependencies..."
cd /workspace/nexliox-frontend/web
if [ -f "package.json" ]; then
    npm install
    print_status "Installed web frontend dependencies"
fi

cd /workspace/nexliox-frontend/mobile
if [ -f "pubspec.yaml" ]; then
    if command_exists flutter; then
        flutter pub get
        print_status "Installed mobile frontend dependencies"
    else
        print_warning "Flutter is not installed. Skipping mobile dependencies."
    fi
fi

# Create environment files
echo "⚙️  Setting up environment files..."
cd /workspace/nexliox-backend

# Create .env files for each service
for domain in domains/*/; do
    if [ -d "$domain" ] && [ -f "${domain}.env.sample" ]; then
        if [ ! -f "${domain}.env" ]; then
            cp "${domain}.env.sample" "${domain}.env"
            print_status "Created .env file for $(basename $domain)"
        fi
    fi
done

# Setup pre-commit hooks
echo "🪝 Setting up pre-commit hooks..."
cd /workspace/nexliox-backend

if command_exists pre-commit; then
    pre-commit install
    print_status "Pre-commit hooks installed"
else
    print_warning "pre-commit is not installed. Install with: pip install pre-commit"
fi

# Initialize database migrations
echo "🗄️  Initializing database migrations..."
for domain in domains/*/; do
    if [ -d "$domain" ] && [ -d "${domain}migrations" ]; then
        print_status "Database migrations available for $(basename $domain)"
    fi
done

# Build TypeScript projects
echo "🔨 Building TypeScript projects..."
cd /workspace/nexliox-backend

for domain in domains/*/; do
    if [ -d "$domain" ] && [ -f "${domain}tsconfig.json" ]; then
        cd "$domain"
        if npm run build; then
            print_status "Built $(basename $domain)"
        else
            print_warning "Failed to build $(basename $domain)"
        fi
        cd ../..
    fi
done

# Verify setup
echo "✅ Verifying setup..."

# Check if essential services are available
if [ -d "domains/auth-service" ]; then
    print_status "Auth service found"
fi

if [ -d "domains/user-profile-service" ]; then
    print_status "User profile service found"
fi

if [ -d "domains/social-feed-service" ]; then
    print_status "Social feed service found"
fi

if [ -d "domains/chat-calls-service" ]; then
    print_status "Chat service found"
fi

if [ -d "domains/ecommerce-service" ]; then
    print_status "Marketplace service found"
fi

print_status "Setup verification complete"

echo "🎉 Nexliox Platform Setup Complete!"
echo ""
echo "Next steps:"
echo "1. Configure environment variables in each service's .env file"
echo "2. Start services with: npm run dev (in each service directory)"
echo "3. Run tests with: npm test"
echo "4. Check documentation for detailed setup instructions"
echo ""
echo "For any issues, check the logs above or refer to the documentation."
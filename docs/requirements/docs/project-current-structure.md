# Nexliox Project Structure Documentation

**Last Updated**: January 13, 2026  
**Version**: 1.4.0

## Overview
Nexliox is a sophisticated, enterprise-grade microservices platform engineered with a modern technology stack. This monorepo architecture encompasses distinct backend and frontend platforms, each hosting specialized microservices and domain-specific components. The platform leverages cloud-native deployment strategies utilizing Kubernetes orchestration, GitOps workflows through ArgoCD, Helm for package management, and Infrastructure-as-Code through Terraform.

The platform consists of:
- **22 Backend Microservices** - Specialized domain services built with Node.js/TypeScript
- **2 Frontend Applications** - Web (Next.js) and Mobile (Flutter) applications
- **15+ Shared Packages** - Common utilities and libraries
- **Cloud-Native Infrastructure** - AWS EKS with complete observability stack
- **GitOps Deployment** - ArgoCD-based continuous deployment with Helm charts

## Root Directory Structure

```
Nexliox/
├── .config/                              # Centralized configuration files
│   ├── .eslintrc.json                    # ESLint configuration
│   ├── .lintstagedrc                     # Lint-staged configuration
│   └── .prettierrc                       # Prettier configuration
├── .env                                  # Root environment configuration
├── .gitignore                            # Git ignore rules
├── .github/                              # GitHub Actions workflows (consolidated)
│   ├── CODEOWNERS                        # Code ownership rules
│   ├── dependabot.yml                    # Dependabot configuration
│   ├── templates/                        # PR/Issue templates
│   │   ├── backend-service-gitignore    # Template for backend service .gitignore
│   │   ├── frontend-service-gitignore   # Template for frontend service .gitignore
│   │   └── mobile-service-gitignore     # Template for mobile service .gitignore
│   └── workflows/                        # CI/CD workflows (50 files total)
│       ├── ai-gateway-ci.yml             # AI Gateway service CI
│       ├── ai-gateway-cd.yml             # AI Gateway service CD
│       ├── auth-service-ci.yml           # Auth Service CI
│       ├── auth-service-cd.yml           # Auth Service CD
│       ├── backend.yml                   # Backend cross-cutting workflow
│       ├── chaos-testing.yml             # Chaos engineering tests
│       ├── chat-calls-service-ci.yml     # Chat Calls Service CI
│       ├── chat-calls-service-cd.yml     # Chat Calls Service CD
│       ├── community-live-service-ci.yml # Community Live Service CI
│       ├── community-live-service-cd.yml # Community Live Service CD
│       ├── content-creation-service-ci.yml # Content Creation Service CI
│       ├── content-creation-service-cd.yml # Content Creation Service CD
│       ├── creator-studio-analytics-service-ci.yml # Creator Analytics Service CI
│       ├── creator-studio-analytics-service-cd.yml # Creator Analytics Service CD
│       ├── ecommerce-service-ci.yml      # E-commerce Service CI
│       ├── ecommerce-service-cd.yml      # E-commerce Service CD
│       ├── events-scheduling-service-ci.yml # Events Service CI
│       ├── events-scheduling-service-cd.yml # Events Service CD
│       ├── help-support-service-ci.yml   # Help Support Service CI
│       ├── help-support-service-cd.yml   # Help Support Service CD
│       ├── job-search-service-ci.yml     # Job Search Service CI
│       ├── job-search-service-cd.yml     # Job Search Service CD
│       ├── knowledge-qa-service-ci.yml   # Knowledge QA Service CI
│       ├── knowledge-qa-service-cd.yml   # Knowledge QA Service CD
│       ├── mobile.yaml                   # Mobile application CI/CD
│       ├── monetization-ads-service-ci.yml # Monetization Ads Service CI
│       ├── monetization-ads-service-cd.yml # Monetization Ads Service CD
│       ├── payments-orchestration-service-ci.yml # Payments Service CI
│       ├── payments-orchestration-service-cd.yml # Payments Service CD
│       ├── qodana_code_quality.yml       # Code quality analysis
│       ├── recommendation-engine-ci.yml  # Recommendation Engine CI
│       ├── recommendation-engine-cd.yml  # Recommendation Engine CD
│       ├── search-discovery-service-ci.yml # Search Service CI
│       ├── search-discovery-service-cd.yml # Search Service CD
│       ├── social-feed-service-ci.yml    # Social Feed Service CI
│       ├── social-feed-service-cd.yml    # Social Feed Service CD
│       ├── social-graph-service-ci.yml   # Social Graph Service CI
│       ├── social-graph-service-cd.yml   # Social Graph Service CD
│       ├── story-status-service-ci.yml   # Story Status Service CI
│       ├── story-status-service-cd.yml   # Story Status Service CD
│       ├── user-notification-service-ci.yml # User Notification Service CI
│       ├── user-notification-service-cd.yml # User Notification Service CD
│       ├── user-profile-service-ci.yml   # User Profile Service CI
│       ├── user-profile-service-cd.yml   # User Profile Service CD
│       ├── user-profile-service-ci.yaml  # User Profile Service CI (alternate)
│       ├── user-profile-service-cd.yaml  # User Profile Service CD (alternate)
│       ├── user-settings-privacy-service-ci.yml # Settings Service CI
│       ├── user-settings-privacy-service-cd.yml # Settings Service CD
│       ├── video-service-ci.yml          # Video Service CI
│       ├── video-service-cd.yml          # Video Service CD
│       └── web.yml                       # Web application CI/CD
├── .githooks/                            # Custom Git hooks for automation
│   └── pre-commit                        # Pre-commit hook script
├── .idea/                                # IDE configuration (JetBrains)
├── .vs/                                  # Visual Studio configuration
├── archives/                             # Historical documentation and security tools
│   └── security/                         # Security tools and reports
│       ├── config/                       # Security configuration files
│       ├── docs/                         # Security documentation
│       ├── reports/                      # Security scan reports
│       └── tools/                        # Security scanning tools
│           ├── gitleaks-bin/             # GitLeaks binary tool
│           │   ├── LICENSE
│           │   └── gitleaks.exe
│           ├── grype-bin/                # Grype binary tool
│           │   ├── LICENSE
│           │   └── grype.exe
│           ├── syft-bin/                 # Syft binary tool
│           │   ├── LICENSE
│           │   └── syft.exe
│           └── trivy-bin/                # Trivy binary tool
│               ├── LICENSE
│               ├── trivy.exe
│               └── contrib/              # Trivy contribution templates
│                   ├── asff.tpl
│                   ├── gitlab-codequality.tpl
│                   ├── gitlab.tpl
│                   ├── html.tpl
│                   └── junit.tpl
├── assets/                               # Project assets (fixed from 'assect')
│   ├── ANALYSIS_GAP                      # Analysis gap documentation
│   └── pngs/                             # Image assets
├── VERSION                               # Version tracking file (moved from deployment/)
├── docs/                                 # Consolidated documentation
│   ├── backend/                          # Backend-specific documentation
│   ├── frontend/                         # Frontend-specific documentation
│   └── requirements/                     # Software requirements specifications
│       ├── docs/                         # Documentation files
│       │   ├── 01_SRS/                   # Core requirements specifications
│       │   │   ├── Nexliox_Global_SRS.md # Global software requirements
│       │   │   ├── 02_User_Flows.md      # User flow documentation
│       │   │   └── 03_UI_UX_Guidelines.md # UI/UX design guidelines
│       │   ├── 02_Services/              # Individual service documentation (22 files)
│       │   │   ├── 01_AI_Gateway_Service.md
│       │   │   ├── 02_Auth_Service.md
│       │   │   ├── 03_Chat_Calls_Service.md
│       │   │   ├── 04_Community_Live_Service.md
│       │   │   ├── 05_Content_Creation_Service.md
│       │   │   ├── 06_Creator_Studio_Service.md
│       │   │   ├── 07_E_Commerce_Service.md
│       │   │   ├── 08_Events_Scheduling_Service.md
│       │   │   ├── 09_Help_Support_Service.md
│       │   │   ├── 10_Job_Search_Service.md
│       │   │   ├── 11_Knowledge_QA_Service.md
│       │   │   ├── 12_Monetization_Ads_Service.md
│       │   │   ├── 13_Payments_Service.md
│       │   │   ├── 14_Recommendation_Service.md
│       │   │   ├── 15_Search_Discovery_Service.md
│       │   │   ├── 16_Social_Feed_Service.md
│       │   │   ├── 17_Social_Graph_Service.md
│       │   │   ├── 18_Story_Status_Service.md
│       │   │   ├── 19_User_Notification_Service.md
│       │   │   ├── 20_User_Profile_Service.md
│       │   │   ├── 21_User_Settings_Service.md
│       │   │   └── 22_Video_Service.md
│       │   ├── 03_Architecture/          # Architecture documentation
│       │   │   ├── 01_Frontend_Architecture.md
│       │   │   ├── 02_Mobile_Architecture.md
│       │   │   └── 03_Infrastructure.md
│       │   ├── 04_Quality_Security/      # Quality and security documentation
│       │   │   ├── 01_Testing_Strategy.md
│       │   │   └── 02_Security.md
│       │   └── project-current-structure.md # This file (project structure guide)
│       └── system_output/                # System output documentation
│           └── System_Description.md     # Auto-generated system description
├── docker/                               # Docker configurations
│   ├── backend/                          # Backend Docker configurations
│   │   ├── Dockerfile                    # Production Dockerfile for backend services
│   │   └── Dockerfile.template           # Template for generating service-specific Dockerfiles
│   └── frontend/                         # Frontend Docker configurations
│       ├── mobile/                       # Mobile app Docker configuration
│       └── web/                          # Web app Docker configuration
├── packages/                             # Shared packages across the platform
│   ├── README.md                         # Package documentation
│   ├── sdk/                              # Auto-generated SDK for all services
│   │   └── src/
│   │       └── generated/                # Generated SDK files (22 service SDKs)
│   └── shared/                           # Shared libraries and utilities (15 packages)
│       ├── auth/                         # Authentication utilities (JWT, OAuth, sessions)
│       │   ├── package.json
│       │   ├── src/
│       │   └── tsconfig.json
│       ├── cache/                        # Caching utilities
│       │   ├── package.json
│       │   ├── src/
│       │   │   ├── CacheService.ts
│       │   │   └── index.ts
│       │   └── tsconfig.json
│       ├── config/                       # Configuration management
│       │   ├── package.json
│       │   ├── src/
│       │   └── tsconfig.json
│       ├── error-handler/                # Error handling utilities
│       │   ├── package.json
│       │   ├── src/
│       │   ├── pnpm-lock.yaml
│       │   └── tsconfig.json
│       ├── eventbus/                     # Event bus (Kafka, RabbitMQ)
│       │   ├── package.json
│       │   ├── src/
│       │   └── tsconfig.json
│       ├── logger/                       # Logging utilities (Winston)
│       │   ├── package.json
│       │   ├── src/
│       │   └── tsconfig.json
│       ├── middleware/                   # Shared middleware
│       │   ├── package.json
│       │   ├── src/
│       │   └── tsconfig.json
│       ├── rate-limiter/                 # Rate limiting service
│       │   ├── package.json
│       │   ├── src/
│       │   │   ├── CentralizedRateLimitService.ts
│       │   │   ├── RateLimitMiddleware.ts
│       │   │   ├── config.ts
│       │   │   └── index.ts
│       │   └── tsconfig.json
│       ├── sdk/                          # SDK generation utilities
│       │   ├── package.json
│       │   ├── src/
│       │   └── tsconfig.json
│       ├── shared-security/              # Security utilities (encryption, hashing)
│       │   ├── package.json
│       │   ├── src/
│       │   │   ├── index.ts
│       │   │   └── jwt/
│       │   │       └── JWTService.ts
│       │   └── tsconfig.json
│       ├── shared-services/              # Shared services (email, SMS, push)
│       │   ├── package.json
│       │   ├── src/
│       │   │   ├── BaseService.ts
│       │   │   └── index.ts
│       │   └── tsconfig.json
│       ├── storage/                      # Storage utilities (S3, local)
│       │   ├── package.json
│       │   ├── src/
│       │   └── tsconfig.json
│       ├── tracing/                      # Distributed tracing (Jaeger, OpenTelemetry)
│       │   ├── package.json
│       │   ├── src/
│       │   └── tsconfig.json
│       ├── types/                        # Shared TypeScript types
│       │   ├── package.json
│       │   ├── src/
│       │   │   ├── ApiDtos.ts
│       │   │   └── index.d.ts
│       │   └── tsconfig.json
│       └── utils/                        # General utilities
│           ├── package.json
│           ├── src/
│           └── tsconfig.json
├── platforms/                            # Main platform code
│   ├── backend/                          # Backend services platform
│   │   ├── docker-compose.yml            # Docker Compose configuration for backend services
│   │   ├── config/                       # Backend configuration files
│   │   │   ├── nginx.conf                # NGINX configuration for reverse proxy
│   │   │   └── frontend-config.js        # Frontend integration configuration
│   │   ├── docs/                         # Backend documentation
│   │   ├── packages/                     # Backend-specific packages (4 packages)
│   │   │   ├── README.md                 # Backend packages guide (150+ lines)
│   │   │   ├── eventbus/                 # Event bus for inter-service communication
│   │   │   ├── logger/                   # Logging utilities
│   │   │   ├── storage/                  # Storage utilities (S3, Local)
│   │   │   └── types/                    # Shared TypeScript type definitions
│   │   ├── domains/                      # Individual microservices (22 services)
│   │   │   ├── README.md                 # Microservices catalog (500+ lines)
│   │   │   ├── ai-gateway/               # AI Gateway Service (Central AI hub)
│   │   │   ├── auth-service/             # Authentication & Authorization Service
│   │   │   ├── chat-calls-service/       # Real-time Chat & Video/Audio Calls
│   │   │   ├── community-live-service/   # Live Streaming & Community Features
│   │   │   ├── content-creation-service/ # Content Creation & Management
│   │   │   ├── creator-studio-analytics-service/ # Creator Analytics Dashboard
│   │   │   ├── ecommerce-service/        # E-commerce & Product Management
│   │   │   ├── events-scheduling-service/ # Event Scheduling & Calendar
│   │   │   ├── help-support-service/     # Help Desk & Customer Support
│   │   │   ├── job-search-service/       # Job Listings & Recruitment
│   │   │   ├── knowledge-qa-service/     # Knowledge Base & Q&A Platform
│   │   │   ├── monetization-ads-service/ # Advertising & Monetization
│   │   │   ├── payments-orchestration-service/ # Payment Processing & Orchestration
│   │   │   ├── recommendation-engine/    # Recommendation Algorithms & ML
│   │   │   ├── search-discovery-service/ # Search & Content Discovery
│   │   │   ├── social-feed-service/      # Social Feed & Timeline
│   │   │   ├── social-graph-service/     # Social Connections & Relationships
│   │   │   ├── story-status-service/     # Stories & Status Updates
│   │   │   ├── user-notification-service/ # Notification System (Push, Email, SMS)
│   │   │   ├── user-profile-service/     # User Profile Management
│   │   │   ├── user-settings-privacy-service/ # User Settings & Privacy Controls
│   │   │   └── video-service/            # Video Processing & Streaming
│   │   │       # (Each service follows identical structure: config/, src/, tests/, migrations/, docs/, etc.)
│   │   └── infra/                        # Infrastructure configurations (moved from root deployment/)
│   │       ├── argocd-root/              # ArgoCD application definitions (22 apps)
│   │       │   ├── project.yaml          # ArgoCD project definition
│   │       │   ├── application.yaml      # Root ArgoCD application
│   │       │   ├── ai-gateway.yaml       # AI Gateway service application
│   │       │   └── ... (20 more service applications)
│   │       ├── helm-root/                # Helm charts (22 charts, one per service)
│   │       │   ├── ai-gateway/           # AI Gateway Helm chart
│   │       │   │   ├── Chart.yaml
│   │       │   │   ├── values.yaml
│   │       │   │   ├── values-production.yaml
│   │       │   │   └── templates/
│   │       │   └── ... (21 more service charts)
│   │       ├── k8s-root/                 # Kubernetes base manifests
│   │       │   ├── api-gateway.yaml
│   │       │   ├── blue-green-deployment.yaml
│   │       │   ├── network-policies.yaml
│   │       │   └── istio/
│   │       ├── manifests/                # Additional Kubernetes manifests
│   │       │   ├── alertmanager-config.yaml
│   │       │   ├── grafana-config.yaml
│   │       │   ├── prometheus-config.yaml
│   │       │   ├── jaeger-deployment.yaml
│   │       │   ├── loki-config.yaml
│   │       │   ├── otel-collector-config.yaml
│   │       │   ├── vault-config.hcl
│   │       │   └── ... (more observability configs)
│   │       ├── terraform-root/           # Terraform IaC configurations
│   │       │   ├── main.tf               # Main configuration
│   │       │   ├── variables.tf
│   │       │   ├── outputs.tf
│   │       │   ├── eks/                  # AWS EKS cluster
│   │       │   ├── iam/                  # AWS IAM roles and policies
│   │       │   ├── rds/                  # AWS RDS databases
│   │       │   ├── redis/                # AWS ElastiCache Redis
│   │       │   └── vpc/                  # AWS VPC networking
│   │       └── deployment-scripts/       # Deployment automation scripts
│   │           ├── deploy.ps1            # PowerShell deployment script
│   │           ├── deploy.sh             # Bash deployment script
│   │           ├── verify-deployment.ps1 # PowerShell verification script
│   │           └── verify-deployment.sh  # Bash verification script
│   └── frontend/                         # Frontend applications platform
│       ├── .turbo/                       # Turborepo cache
│       ├── .eslintrc.json                # ESLint configuration
│       ├── .gitignore                    # Git ignore rules
│       ├── .prettierignore               # Prettier ignore rules
│       ├── .prettierrc                   # Prettier configuration
│       ├── package.json                  # Root package configuration
│       ├── pnpm-lock.yaml                # Dependency lock file
│       ├── pnpm-workspace.yaml           # Pnpm workspace configuration
│       ├── turbo.json                    # Turborepo configuration
│       ├── generate_frontend_project_tree.py # Frontend tree generator
│       ├── docs/                         # Frontend-specific documentation
│       ├── tools/                        # Development tools and scripts
│       │   ├── generators/               # Code generators
│       │   ├── scripts/                  # Utility scripts
│       │   └── validators/               # Validation tools
│       ├── apps/                         # Frontend applications
│       │   ├── mobile/                   # Mobile application (Flutter)
│       │   │   ├── .dart_tool/           # Dart tools cache
│       │   │   ├── .flutter-plugins-dependencies # Flutter plugin dependencies
│       │   │   ├── .gitignore            # Git ignore rules
│       │   │   ├── .idea/                # IDE configuration
│       │   │   ├── .metadata             # Flutter metadata
│       │   │   ├── analysis_options.yaml # Dart analysis options
│       │   │   ├── pubspec.yaml          # Flutter package configuration
│       │   │   ├── pubspec.lock          # Flutter dependency lock
│       │   │   ├── nexliox_mobile.iml    # IntelliJ module file
│       │   │   ├── android/              # Android platform code
│       │   │   │   ├── app/              # Android app module
│       │   │   │   │   ├── src/          # Android source code
│       │   │   │   │   ├── build.gradle  # Android build configuration
│       │   │   │   │   └── AndroidManifest.xml # Android manifest
│       │   │   │   ├── gradle/           # Gradle wrapper
│       │   │   │   ├── build.gradle      # Root build configuration
│       │   │   │   └── settings.gradle   # Gradle settings
│       │   │   ├── ios/                  # iOS platform code
│       │   │   │   ├── Runner/           # iOS app target
│       │   │   │   │   ├── AppDelegate.swift # iOS app delegate
│       │   │   │   │   ├── Info.plist    # iOS configuration
│       │   │   │   │   └── Assets.xcassets # iOS assets
│       │   │   │   ├── Runner.xcodeproj/ # Xcode project
│       │   │   │   └── Podfile           # CocoaPods dependencies
│       │   │   ├── linux/                # Linux platform code
│       │   │   ├── macos/                # macOS platform code
│       │   │   ├── windows/              # Windows platform code
│       │   │   ├── web/                  # Web platform code
│       │   │   ├── assets/               # Application assets
│       │   │   │   ├── images/           # Image assets
│       │   │   │   ├── fonts/            # Font assets
│       │   │   │   ├── icons/            # Icon assets
│       │   │   │   └── animations/       # Animation assets (Lottie, etc.)
│       │   │   ├── lib/                  # Flutter source code
│       │   │   │   ├── main.dart         # Application entry point
│       │   │   │   ├── app_shell/        # App shell infrastructure
│       │   │   │   │   ├── navigation/   # Navigation system
│       │   │   │   │   ├── routing/      # Routing configuration
│       │   │   │   │   ├── state/        # State management
│       │   │   │   │   └── theme/        # Theme configuration
│       │   │   │   ├── core/             # Core functionality
│       │   │   │   │   ├── api/          # API client
│       │   │   │   │   ├── auth/         # Authentication
│       │   │   │   │   ├── models/       # Data models
│       │   │   │   │   ├── services/     # Core services
│       │   │   │   │   ├── utils/        # Utility functions
│       │   │   │   │   └── constants/    # Constants
│       │   │   │   ├── miniapps/         # Mini-applications (Feature modules)
│       │   │   │   │   ├── social/       # Social features
│       │   │   │   │   │   ├── feed/     # Social feed
│       │   │   │   │   │   ├── profile/  # User profiles
│       │   │   │   │   │   └── messaging/ # Messaging
│       │   │   │   │   ├── commerce/     # E-commerce features
│       │   │   │   │   │   ├── products/ # Product catalog
│       │   │   │   │   │   ├── cart/     # Shopping cart
│       │   │   │   │   │   └── checkout/ # Checkout flow
│       │   │   │   │   ├── content/      # Content features
│       │   │   │   │   │   ├── create/   # Content creation
│       │   │   │   │   │   ├── view/     # Content viewing
│       │   │   │   │   │   └── edit/     # Content editing
│       │   │   │   │   ├── video/        # Video features
│       │   │   │   │   ├── live/         # Live streaming
│       │   │   │   │   ├── jobs/         # Job search
│       │   │   │   │   ├── events/       # Events & scheduling
│       │   │   │   │   ├── knowledge/    # Knowledge base
│       │   │   │   │   └── creator_studio/ # Creator studio
│       │   │   │   └── shared/           # Shared widgets and utilities
│       │   │   │       ├── widgets/      # Reusable widgets
│       │   │   │       ├── animations/   # Shared animations
│       │   │   │       ├── theme/        # Theme components
│       │   │   │       └── utils/        # Shared utilities
│       │   │   └── test/                 # Flutter tests
│       │   │       ├── unit/             # Unit tests
│       │   │       ├── widget/           # Widget tests
│       │   │       └── integration/      # Integration tests
│       │   │
│       │   └── web/                      # Web application (Next.js)
│       │       ├── .eslintrc.json        # ESLint configuration
│       │       ├── .next/                # Next.js build output
│       │       ├── .turbo/               # Turborepo cache
│       │       ├── package.json          # Package configuration
│       │       ├── next.config.mjs       # Next.js configuration
│       │       ├── next-env.d.ts         # Next.js TypeScript definitions
│       │       ├── tsconfig.json         # TypeScript configuration
│       │       ├── postcss.config.js     # PostCSS configuration
│       │       ├── tailwind.config.ts    # Tailwind CSS configuration
│       │       ├── globals.css           # Global styles
│       │       ├── app/                  # Next.js app directory
│       │       │   ├── layout.tsx        # Root layout
│       │       │   ├── layout.jsx        # Alternative layout
│       │       │   ├── page.tsx          # Home page
│       │       │   ├── (shell)/          # App shell routes
│       │       │   │   ├── layout.tsx    # Shell layout
│       │       │   │   ├── home/         # Home page
│       │       │   │   ├── profile/      # Profile pages
│       │       │   │   ├── settings/     # Settings pages
│       │       │   │   └── notifications/ # Notifications
│       │       │   └── miniapps/         # Mini-applications (Feature routes)
│       │       │       ├── social/       # Social features
│       │       │       │   ├── feed/     # Social feed
│       │       │       │   ├── profile/  # User profiles
│       │       │       │   └── messages/ # Messaging
│       │       │       ├── commerce/     # E-commerce features
│       │       │       │   ├── products/ # Product catalog
│       │       │       │   ├── cart/     # Shopping cart
│       │       │       │   └── orders/   # Order management
│       │       │       ├── content/      # Content features
│       │       │       │   ├── create/   # Content creation
│       │       │       │   ├── explore/  # Content discovery
│       │       │       │   └── library/  # Content library
│       │       │       ├── video/        # Video features
│       │       │       ├── live/         # Live streaming
│       │       │       ├── jobs/         # Job search
│       │       │       ├── events/       # Events & scheduling
│       │       │       ├── knowledge/    # Knowledge base
│       │       │       └── creator-studio/ # Creator studio
│       │       ├── components/           # React components
│       │       │   ├── ui/               # UI components
│       │       │   │   ├── button/       # Button component
│       │       │   │   ├── input/        # Input components
│       │       │   │   ├── modal/        # Modal component
│       │       │   │   └── card/         # Card component
│       │       │   ├── layout/           # Layout components
│       │       │   │   ├── header/       # Header component
│       │       │   │   ├── footer/       # Footer component
│       │       │   │   ├── sidebar/      # Sidebar component
│       │       │   │   └── navigation/   # Navigation components
│       │       │   ├── features/         # Feature-specific components
│       │       │   └── shared/           # Shared components
│       │       └── test/                 # Test files
│       │           ├── unit/             # Unit tests
│       │           ├── integration/      # Integration tests
│       │           └── e2e/              # End-to-end tests
│       │
│       └── packages/                     # Shared frontend packages
│           ├── assets/                   # Shared assets
│           │   ├── images/               # Shared images
│           │   ├── icons/                # Shared icons
│           │   └── fonts/                # Shared fonts
│           ├── config/                   # Shared configuration
│           │   ├── tsconfig.json         # Base TypeScript config
│           │   ├── eslint-config/        # Shared ESLint config
│           │   └── jest-config/          # Shared Jest config
│           ├── core/                     # Core frontend utilities
│           │   ├── api/                  # API client utilities
│           │   ├── auth/                 # Authentication utilities
│           │   ├── hooks/                # Shared React hooks
│           │   ├── state/                # State management
│           │   └── utils/                # Utility functions
│           ├── types/                    # Shared TypeScript types
│           │   ├── api/                  # API types
│           │   ├── models/               # Data model types
│           │   └── common/               # Common types
│           └── ui/                       # Shared UI component library
│               ├── components/           # UI components
│               ├── styles/               # Shared styles
│               ├── theme/                # Theme definitions
│               └── tokens/               # Design tokens
├── scripts/                              # Global utility scripts
│   ├── bootstrap.js                      # Project initialization script
│   └── validate-setup.js                 # Setup validation script
├── generate_project_tree.py              # Root project tree generator
├── package.json                          # Root package configuration
├── pnpm-lock.yaml                        # Dependency lock file
├── pnpm-workspace.yaml                   # Pnpm workspace configuration
└── VERSION                               # Version file (at root level)
```

## Key Components

### Backend Microservices Architecture

The platform consists of **22 specialized microservices**, each following **Clean Architecture** principles with clear separation of concerns:

#### Service Architecture Layers

Each microservice is structured with the following layers:

1. **Presentation Layer** (`src/presentation/`)
   - HTTP Controllers: Handle incoming requests
   - Routes: Define API endpoints
   - Middlewares: Request/response processing
   - Validators: Input validation with class-validator
   - Serializers: Response formatting
   - WebSocket handlers: Real-time communication

2. **Application Layer** (`src/application/`)
   - Use Cases: Business logic implementation
   - Application Services: Orchestrate domain operations
   - DTOs: Data Transfer Objects for communication
   - Command/Query handlers: CQRS pattern implementation

3. **Domain Layer** (`src/domain/`)
   - Entities: Core business objects
   - Value Objects: Immutable value representations
   - Repository Interfaces: Data access contracts
   - Domain Services: Business logic operations
   - Domain Events: Event-driven communication

4. **Infrastructure Layer** (`src/infrastructure/`)
   - Database: PostgreSQL, MongoDB implementations
   - Cache: Redis, In-memory cache implementations
   - Messaging: Kafka, RabbitMQ producers/consumers
   - External Services: Third-party API integrations
   - Monitoring: Prometheus metrics, Jaeger tracing

5. **Background Jobs** (`src/background-jobs/`)
   - Workers: Asynchronous job processors
   - Queues: Job queue definitions
   - Schedulers: Cron-based job scheduling

#### Complete Service List

1. **ai-gateway** - Central AI hub for ML model orchestration and AI service integration
2. **auth-service** - Authentication, authorization, JWT, OAuth, and session management
3. **chat-calls-service** - Real-time chat, voice, and video call infrastructure
4. **community-live-service** - Live streaming, community engagement, and broadcast features
5. **content-creation-service** - Content creation tools, editors, and publishing workflows
6. **creator-studio-analytics-service** - Creator dashboard, analytics, and performance metrics
7. **ecommerce-service** - Product catalog, inventory, and e-commerce functionality
8. **events-scheduling-service** - Event management, calendar, and scheduling system
9. **help-support-service** - Customer support, ticketing, and help desk system
10. **job-search-service** - Job listings, applications, and recruitment platform
11. **knowledge-qa-service** - Knowledge base, Q&A platform, and documentation
12. **monetization-ads-service** - Advertising engine, ad serving, and monetization
13. **payments-orchestration-service** - Payment processing, transactions, and financial operations
14. **recommendation-engine** - ML-powered recommendation algorithms and personalization
15. **search-discovery-service** - Full-text search, content discovery, and filtering
16. **social-feed-service** - Social feed, timeline, and content distribution
17. **social-graph-service** - Social connections, relationships, and follower management
18. **story-status-service** - Ephemeral stories, status updates, and temporary content
19. **user-notification-service** - Multi-channel notifications (push, email, SMS, in-app)
20. **user-profile-service** - User profile management, bio, and account information
21. **user-settings-privacy-service** - User preferences, privacy controls, and settings
22. **video-service** - Video upload, processing, transcoding, and streaming

### Frontend Applications

The platform includes two modern frontend applications:

#### Mobile Application (Flutter)
- **Framework**: Flutter for cross-platform development
- **Platforms**: iOS, Android, Web, Windows, Linux, macOS
- **Architecture**: Shell/Mini-App pattern with modular features
- **Key Features**:
  - App Shell: Core navigation, routing, and state management
  - Mini-Apps: Modular feature implementations (social, commerce, content, etc.)
  - Shared Widgets: Reusable UI components library
  - Multi-platform support with platform-specific code
  - Responsive design with adaptive layouts
  - State management with Provider/Riverpod/BLoC patterns

#### Web Application (Next.js)
- **Framework**: Next.js 14+ with App Router
- **UI Library**: React 18+ with TypeScript
- **Styling**: Tailwind CSS with PostCSS
- **Architecture**: Shell/Mini-App pattern matching mobile
- **Key Features**:
  - Server Components and Client Components
  - File-based routing with App Router
  - API Routes for BFF (Backend-for-Frontend) pattern
  - Static Site Generation (SSG) and Server-Side Rendering (SSR)
  - Image optimization with next/image
  - SEO optimization with metadata API
  - Progressive Web App (PWA) capabilities

### Shared Packages Ecosystem

#### Root Shared Packages (`packages/shared/`)
**15 specialized packages** providing common functionality:

1. **auth/** - JWT, OAuth, session management utilities
2. **cache/** - Redis and in-memory caching with decorators
3. **config/** - Configuration loaders and validators
4. **error-handler/** - Custom exceptions and error middleware
5. **eventbus/** - Kafka/RabbitMQ event bus integration
6. **logger/** - Winston-based structured logging
7. **middleware/** - Auth, CORS, Helmet, validation middlewares
8. **rate-limiter/** - Redis-based rate limiting strategies
9. **sdk/** - SDK generation utilities and templates
10. **shared-security/** - Encryption, hashing, sanitization utilities
11. **shared-services/** - Email, SMS, push notification services
12. **storage/** - S3, local storage abstractions
13. **tracing/** - Jaeger, OpenTelemetry distributed tracing
14. **types/** - Shared TypeScript type definitions
15. **utils/** - Date, string, array, validation utilities

#### Frontend Shared Packages (`platforms/frontend/packages/`)
- **assets/** - Shared images, icons, fonts
- **config/** - Shared build and linting configurations
- **core/** - API clients, hooks, state management
- **types/** - Frontend TypeScript types
- **ui/** - Component library with design tokens

### Deployment & Infrastructure

#### Kubernetes & Helm
- **22 Helm Charts**: One per microservice with templates for:
  - Deployments with resource limits and requests
  - Services (ClusterIP, NodePort, LoadBalancer)
  - ConfigMaps for environment-specific configuration
  - Secrets management with sealed secrets
  - Horizontal Pod Autoscalers (HPA) for auto-scaling
  - Ingress rules for external access
  - Service Accounts with RBAC
  - PersistentVolumeClaims for stateful services

#### GitOps with ArgoCD
- **Declarative deployments**: Git as single source of truth
- **Automatic sync**: Continuous deployment from Git repositories
- **22 Application definitions**: One per microservice
- **Multi-environment support**: Dev, staging, production
- **Rollback capabilities**: Easy rollback to previous versions

#### Terraform Infrastructure
Infrastructure managed as code with modules for:

1. **EKS Cluster** (`terraform/eks/`)
   - Multi-AZ Kubernetes cluster
   - Managed node groups with auto-scaling
   - Cluster autoscaler integration
   - IAM roles for service accounts (IRSA)

2. **VPC Networking** (`terraform/vpc/`)
   - Public and private subnets across multiple AZs
   - NAT gateways for outbound traffic
   - Security groups for network isolation
   - VPC endpoints for AWS services

3. **RDS Databases** (`terraform/rds/`)
   - Multi-AZ PostgreSQL clusters
   - Automated backups and snapshots
   - Read replicas for scaling
   - Parameter groups for optimization

4. **ElastiCache Redis** (`terraform/redis/`)
   - Redis clusters for caching and sessions
   - Cluster mode enabled for horizontal scaling
   - Automatic failover

5. **IAM** (`terraform/iam/`)
   - Service-specific IAM roles
   - Least privilege access policies
   - Cross-account access configurations

6. **DNS** (`terraform/dns.tf`)
   - Route53 hosted zones
   - Domain records management
   - Health checks and routing policies

### Observability Stack

Complete observability with industry-standard tools:

#### Monitoring & Metrics
- **Prometheus**: Time-series metrics collection
  - Service metrics (latency, throughput, error rate)
  - Infrastructure metrics (CPU, memory, disk, network)
  - Custom business metrics
  - Alerting rules for SLO violations

- **Grafana**: Visualization and dashboards
  - Pre-built dashboards for each service
  - Infrastructure overview dashboards
  - Business metrics dashboards
  - Alert management interface

#### Distributed Tracing
- **Jaeger**: Distributed tracing system
  - Request flow visualization
  - Performance bottleneck identification
  - Service dependency mapping
  - Trace sampling and storage

- **OpenTelemetry**: Telemetry data collection
  - Standardized instrumentation
  - Auto-instrumentation for Node.js
  - Trace context propagation
  - Custom span creation

#### Logging
- **Loki**: Log aggregation system
  - Centralized log collection
  - LogQL query language
  - Integration with Grafana
  - Log retention policies

- **Winston**: Application logging library
  - Structured logging format (JSON)
  - Multiple log transports
  - Log levels (error, warn, info, debug)
  - Contextual logging with correlation IDs

#### Alerting
- **Alertmanager**: Alert routing and management
  - Alert deduplication and grouping
  - Multi-channel notifications (Slack, email, PagerDuty)
  - Silencing and inhibition rules
  - Alert escalation policies

### Security Infrastructure

Comprehensive security measures across the platform:

#### Container Security
- **Trivy**: Container image scanning
  - Vulnerability detection in dependencies
  - Configuration issues identification
  - Secret detection in images
  - License compliance checking

#### Secrets Management
- **HashiCorp Vault**: Secrets storage and rotation
  - Dynamic secrets generation
  - Encryption as a service
  - PKI certificate management
  - Audit logging

#### Network Security
- **Istio Service Mesh** (Optional)
  - mTLS for service-to-service communication
  - Traffic encryption
  - Access control policies
  - Circuit breaking and retries

- **Network Policies**: Kubernetes network segmentation
  - Ingress/egress rules
  - Namespace isolation
  - Pod-to-pod communication control

#### Application Security
- **Rate Limiting**: DDoS protection
- **Input Validation**: XSS and injection prevention
- **CORS Policies**: Cross-origin request control
- **Helmet.js**: HTTP header security
- **JWT Authentication**: Secure token-based auth
- **OAuth 2.0**: Third-party authentication

## Development Workflow

### Monorepo Management
- **pnpm Workspaces**: Efficient package management
  - Shared dependencies across packages
  - Fast installation with symlinks
  - Isolated package builds
  - Workspace-level scripts

- **Turborepo**: Build system optimization
  - Intelligent caching
  - Parallel execution
  - Dependency graph awareness
  - Remote caching support

### Code Quality
- **ESLint**: JavaScript/TypeScript linting
  - Consistent code style
  - Error prevention
  - Best practices enforcement

- **Prettier**: Code formatting
  - Automatic formatting on save
  - Consistent style across codebase
  - Integration with Git hooks

- **Lint-Staged**: Pre-commit checks
  - Run linters on staged files only
  - Fast feedback loop
  - Prevent bad code from being committed

- **Husky**: Git hooks management
  - Pre-commit hooks
  - Pre-push hooks
  - Commit message validation

### Testing Strategy
- **Unit Tests**: Jest for backend, Flutter Test for mobile
- **Integration Tests**: Supertest for API testing
- **E2E Tests**: Cypress for web, Integration tests for mobile
- **Load Testing**: k6 for performance testing
- **Test Coverage**: 80%+ target coverage

### Documentation
Comprehensive documentation hierarchy:

1. **SRS Documentation** (`developer instruction/SRS/docs/`)
   - Global requirements specification
   - Individual service specifications (22 files)
   - Architecture documentation
   - UI/UX guidelines
   - Testing strategy
   - Security guidelines

2. **API Documentation**
   - OpenAPI/Swagger specifications per service
   - Interactive API documentation
   - SDK documentation

3. **Code Documentation**
   - JSDoc comments for TypeScript
   - DartDoc comments for Flutter
   - README files in each package

## Technology Stack Summary

### Backend Technologies
- **Runtime**: Node.js 18+ with TypeScript 5+
- **Framework**: Express.js with clean architecture
- **Databases**: 
  - PostgreSQL (primary relational database)
  - MongoDB (document store for specific services)
  - Redis (caching and session store)
- **Message Queues**: Kafka, RabbitMQ
- **Testing**: Jest, Supertest, k6
- **API Documentation**: OpenAPI 3.0, Swagger

### Frontend Technologies
- **Web**: 
  - Next.js 14+ (React framework)
  - TypeScript 5+
  - Tailwind CSS (styling)
  - React Query (data fetching)
  - Zustand (state management)
- **Mobile**:
  - Flutter 3.16+ (cross-platform framework)
  - Dart 3.2+
  - Provider/Riverpod (state management)
  - Dio (HTTP client)

### Infrastructure & DevOps
- **Cloud Provider**: AWS (primary)
- **Container Orchestration**: Kubernetes (EKS)
- **Container Runtime**: Docker
- **IaC**: Terraform
- **GitOps**: ArgoCD
- **Package Management**: Helm
- **CI/CD**: GitHub Actions
- **Monitoring**: Prometheus, Grafana
- **Logging**: Loki, Winston
- **Tracing**: Jaeger, OpenTelemetry
- **Service Mesh**: Istio (optional)

### Development Tools
- **Monorepo**: pnpm workspaces
- **Build System**: Turborepo
- **Version Control**: Git, GitHub
- **Code Quality**: ESLint, Prettier
- **Git Hooks**: Husky, Lint-Staged
- **Package Manager**: pnpm (backend), pub (Flutter)

## Getting Started

### Prerequisites
- Node.js 18+
- pnpm 8+
- Docker & Docker Compose
- Kubernetes cluster (local or cloud)
- Terraform 1.0+
- Flutter SDK 3.16+ (for mobile development)
- AWS CLI (for cloud deployment)

### Initial Setup
```bash
# Clone repository
git clone <repository-url>
cd Nexliox

# Install dependencies
pnpm install

# Bootstrap project
node scripts/bootstrap.js

# Validate setup
node scripts/validate-setup.js
```

### Local Development
```bash
# Start all backend services
cd platforms/backend
docker-compose up

# Start web application
cd platforms/frontend/apps/web
pnpm dev

# Start mobile application
cd platforms/frontend/apps/mobile
flutter run
```

### Running Tests
```bash
# Run all tests
pnpm test

# Run tests for specific service
cd platforms/backend/domains/auth-service
pnpm test

# Run with coverage
pnpm test:coverage
```

## Project Metrics

- **Total Microservices**: 22
- **Backend Services**: 22 (Node.js/TypeScript)
- **Frontend Applications**: 2 (Next.js Web + Flutter Mobile)
- **Shared Packages**: 15 (backend) + 5 (frontend)
- **GitHub Actions Workflows**: 50 files
- **Helm Charts**: 22
- **ArgoCD Applications**: 22
- **Security Tools**: 4 (Gitleaks, Grype, Syft, Trivy)
- **Lines of Code**: 500,000+ (estimated)
- **Deployment Targets**: AWS EKS
- **Supported Platforms**: Web, iOS, Android, Linux, Windows, macOS

## Contributing

Please refer to the [Developer Task Flow](../Developer_Task_flow.md) documentation for contribution guidelines and development workflow.

## License

[Add license information]

---

*This documentation is maintained by the Nexliox development team. Last updated: January 13, 2026*
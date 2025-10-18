# ProposalForge - AI-Powered Business Proposal Generator

## Overview

ProposalForge is an enterprise-grade business proposal generation platform designed for startup founders. The application enables users to create professional, AI-powered business proposals in minutes using intelligent templates. It features enterprise security through Replit SSO authentication, AI-powered content generation via OpenAI GPT-5, and supports multiple proposal categories (SaaS, consulting, product-based).

The platform follows a productivity-focused design philosophy inspired by Linear, Notion, and Stripe, emphasizing professional minimalism, clarity, and efficiency.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast HMR and optimized production builds
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management and caching

**UI Component System**
- shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Class Variance Authority (CVA) for variant-based component styling
- Custom design system following the "New York" style with professional minimalism
- Support for light and dark themes with persistent user preferences

**State Management Approach**
- TanStack Query handles all server state with automatic caching and refetching
- React Context for global UI state (theme, sidebar)
- Local component state for form inputs and UI interactions
- No global client state management library (Redux/Zustand) - keeps architecture simple

**Design Decisions**
- Component-based architecture with clear separation of UI components (`client/src/components/ui`) and page components (`client/src/pages`)
- Path aliases configured for clean imports (`@/` for client code, `@shared/` for shared types)
- Typography uses Inter font from Google Fonts for interface elements
- Responsive design with mobile-first breakpoints

### Backend Architecture

**Server Framework**
- Express.js for HTTP server and middleware
- Node.js runtime with ESM module system
- TypeScript for type safety across the entire stack

**Authentication & Session Management**
- Replit OAuth/OIDC integration for enterprise SSO authentication
- Passport.js with OpenID Connect strategy for authentication flow
- Express session middleware with PostgreSQL session store (connect-pg-simple)
- Session-based authentication with secure cookies (httpOnly, secure flags)
- 7-day session TTL with automatic cleanup

**API Design**
- RESTful API endpoints under `/api` prefix
- Authentication middleware protecting all routes except login
- Consistent error handling with status codes and JSON responses
- Request/response logging middleware for debugging

**Code Organization**
- Shared schema definitions in `shared/schema.ts` using Drizzle ORM
- Separation of concerns: routes, storage layer, external service integrations
- Storage abstraction pattern (`IStorage` interface) for database operations

### Data Storage

**Database System**
- PostgreSQL via Neon serverless driver with WebSocket support
- Drizzle ORM for type-safe database operations and schema management
- Schema-first approach with TypeScript types generated from Drizzle schemas

**Database Schema Design**
- **sessions**: OAuth session storage (required for Replit Auth)
- **users**: User profiles with OAuth data (id, email, name, profile image)
- **proposals**: User-created proposals with title, client info, status, and JSON content
- **templates**: Reusable proposal templates with category, structure, and default/user-created flags

**Data Access Patterns**
- Repository pattern through `DatabaseStorage` class implementing `IStorage` interface
- Drizzle query builder for type-safe queries
- Upsert operations for user synchronization with OAuth provider
- Relational queries using Drizzle relations for user-proposal associations

**Schema Evolution**
- Drizzle Kit for schema migrations (configured in `drizzle.config.ts`)
- Migration files stored in `migrations/` directory
- Push-based deployment with `db:push` script for development

### External Dependencies

**Authentication Service**
- Replit OAuth/OIDC provider (`https://replit.com/oidc` by default)
- OpenID Connect Discovery for dynamic configuration
- JWT-based tokens with claims-based user identification
- Requires `REPL_ID`, `ISSUER_URL`, and `SESSION_SECRET` environment variables

**AI Content Generation**
- OpenAI API integration for proposal content generation
- GPT-5 model (latest as of August 2025) for high-quality output
- Structured prompts that incorporate template structure, business context, and client information
- JSON-formatted responses for easy integration with proposal editor
- Requires `OPENAI_API_KEY` environment variable

**Database Service**
- Neon serverless PostgreSQL for managed database hosting
- WebSocket-based connections for serverless compatibility
- Connection string via `DATABASE_URL` environment variable
- Auto-provisioned through Replit infrastructure

**UI Component Libraries**
- Radix UI primitives for accessible, unstyled components (accordion, dialog, dropdown, etc.)
- Lucide React for consistent iconography
- React Hook Form with Zod resolvers for form validation
- date-fns for date manipulation

**Development Tools**
- Replit-specific Vite plugins for development experience (runtime error modal, cartographer, dev banner)
- ESBuild for server-side bundling in production
- TypeScript compiler for type checking (no emit, bundler handles compilation)

**Seed Data**
- Default templates for SaaS, Consulting, and Product proposals
- Seeding script (`server/seed.ts`) populates templates on first run
- Template structure includes common sections: executive summary, problem statement, solution, market analysis, pricing
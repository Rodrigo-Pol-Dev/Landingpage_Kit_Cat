# Overview

This is a full-stack web application built with React and Express.js featuring a modern landing page with payment processing capabilities. The application uses shadcn/ui components with a mobile-first responsive design, Stripe integration for payments, and includes a multi-step checkout flow. It's designed as a complete digital solutions platform with plan selection, address collection, and payment processing.

# User Preferences

Preferred communication style: Simple, everyday language.
Programming language: Portuguese (Brazil) for interface and documentation.

# System Architecture

## Frontend Architecture

The frontend is built with React 18 using TypeScript and follows a component-based architecture:

- **UI Framework**: React with TypeScript for type safety
- **Styling**: Tailwind CSS for utility-first styling with custom design tokens
- **Component Library**: shadcn/ui components built on Radix UI primitives for accessibility
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Build Tool**: Vite for fast development and optimized production builds
- **Theme System**: Custom theme provider supporting light/dark modes with CSS variables

The application uses a monorepo structure with the client code in the `client/` directory. Components are organized into UI components (`components/ui/`) and custom landing page components (`components/`) with page components (`pages/`). The main landing page features a multi-step checkout flow with Hero, PriceSelector, AddressSection, and TotalBar components.

## Backend Architecture

The backend is an Express.js server with TypeScript:

- **Framework**: Express.js with TypeScript for API endpoints
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Session Management**: Express sessions with PostgreSQL session store
- **Payment Processing**: Stripe integration for handling payments
- **Environment Configuration**: Zod for runtime environment validation
- **Development**: Hot reloading with Vite integration in development mode

The server follows a modular approach with separate files for routes, storage abstractions, and configuration.

## Data Storage

- **Primary Database**: PostgreSQL configured via Drizzle ORM
- **Schema Management**: Drizzle Kit for database migrations
- **Type Safety**: Drizzle generates TypeScript types from database schema
- **Session Storage**: PostgreSQL-backed session storage using connect-pg-simple
- **Development Fallback**: In-memory storage implementation for development/testing

The database schema is defined in `shared/schema.ts` with a users table supporting authentication.

## Authentication and Authorization

The application includes a basic user management system:

- **User Model**: Username/password based authentication
- **Session Management**: Server-side sessions stored in PostgreSQL
- **Storage Interface**: Abstracted storage layer supporting both database and in-memory implementations
- **Type Safety**: Zod schemas for input validation

## Development and Deployment

- **Development**: Vite dev server with HMR and Express backend
- **Build Process**: Vite builds frontend, esbuild bundles backend
- **Environment Management**: Separate client and server environment validation
- **Database Migrations**: Drizzle Kit for schema changes
- **Hot Reloading**: Full-stack hot reloading in development

# Recent Changes

## Landing Page Implementation (Completed - Etapa 2)
- **Date**: August 13, 2025
- **Implementation**: Mobile-first responsive landing page with multi-step checkout flow
- **Components Created**:
  - `Hero.tsx`: Main hero section with title, subtitle, and trust badges
  - `PriceSelector.tsx`: Interactive plan selection with Básico, Plus (highlighted), and Pro options
  - `AddressSection.tsx`: Collapsible address form section (placeholder for etapa 3)
  - `TotalBar.tsx`: Fixed bottom bar on mobile showing selected plan and total
- **Features**:
  - Plan selection triggers smooth scroll to address section
  - Mobile-first responsive design with Tailwind CSS
  - Accessibility features (ARIA attributes, keyboard navigation)
  - Visual feedback for selected plans and progress tracking
  - Stripe integration preparation for payment processing

## Address Form Implementation (Completed - Etapa 3)
- **Date**: August 13, 2025
- **Implementation**: Complete Brazilian address form with validation and ViaCEP integration
- **Libraries Created**:
  - `address.ts`: Address schema validation with Zod, BR states enum, ViaCEP API integration
  - `masks.ts`: Input masking utilities for CEP and phone number formatting
- **Form Features**:
  - Real-time validation with Zod schema and debounced error handling
  - Input masks for CEP (00000-000) and phone ((11) 99999-9999)
  - Automatic address lookup via ViaCEP API when CEP is entered
  - LocalStorage persistence for form data drafts
  - Complete accessibility with ARIA attributes and error descriptions
  - Mobile-first responsive design with proper field organization
- **User Experience**:
  - Form appears with smooth transition after plan selection
  - Auto-save functionality prevents data loss
  - Clear visual feedback for validation states
  - TotalBar button enables only when address is complete and valid

## Shipping Calculator Implementation (Completed - Etapa 4)
- **Date**: August 13, 2025
- **Implementation**: Complete shipping calculation system using external delivery platform APIs
- **Architecture**: 
  - Simplified to use external delivery platform APIs instead of internal calculation
  - No need for local geocoding, route calculation, or environment variables
  - Clean separation between UI and delivery platform integration
- **Backend Created**:
  - `server/delivery/index.ts`: Main delivery quotation logic with external platform integration
  - `server/routes.ts`: Added `/api/shipping/quote` endpoint with validation
  - Platform-agnostic architecture ready for any delivery service API
- **Frontend Features**:
  - Enhanced `TotalBar.tsx` with freight display, loading states, and provider metadata
  - Updated `home.tsx` with freight calculation flow and error handling
  - Real-time freight calculation with toast notifications
  - Visual freight metadata showing distance, ETA, and provider type
- **User Experience**:
  - "Calcular frete" button appears after valid address
  - Loading spinner during calculation
  - Success toast with freight details (provider, distance, price)
  - Error handling for out-of-radius and service issues
  - "Ir para pagamento" button enabled after freight calculation
- **Integration Ready**: Structure prepared for real delivery platform APIs (Uber Flash, Loggi, etc.)

# External Dependencies

## Payment Processing
- **Stripe**: Complete payment processing integration with both client-side (@stripe/stripe-js, @stripe/react-stripe-js) and server-side (stripe) SDKs for handling payment intents and transactions

## Database and ORM
- **PostgreSQL**: Primary database via @neondatabase/serverless for cloud-native deployments
- **Drizzle ORM**: Type-safe database operations with drizzle-orm and drizzle-kit for migrations
- **Session Storage**: connect-pg-simple for PostgreSQL-backed Express sessions

## UI and Styling
- **Radix UI**: Comprehensive set of accessible React components (@radix-ui/react-*) including dialogs, dropdowns, forms, and navigation
- **Tailwind CSS**: Utility-first CSS framework with custom design system configuration
- **Lucide React**: Icon library for consistent iconography

## Development Tools
- **Vite**: Build tool and development server with React plugin
- **TypeScript**: Static type checking across the entire application
- **ESBuild**: Fast JavaScript bundler for production backend builds

## Form and Data Management
- **React Hook Form**: Form state management with @hookform/resolvers for validation
- **TanStack Query**: Server state management and caching
- **Zod**: Runtime type validation for environment variables and API schemas

## Utility Libraries
- **date-fns**: Date manipulation and formatting
- **clsx & tailwind-merge**: Conditional CSS class composition
- **class-variance-authority**: Component variant management
- **cmdk**: Command palette component
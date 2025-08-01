# Overview

AnimalAI is a web application that generates AI-powered animal videos from text prompts. Users can input descriptions of animals and scenes, select video duration and style preferences, and receive realistic AI-generated videos. The application features a modern React frontend with a dark theme, real-time generation progress tracking, and a gallery of recent generations.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The client is built with **React 18** using TypeScript and follows a component-based architecture:

- **UI Framework**: Utilizes shadcn/ui components with Radix UI primitives for consistent, accessible design
- **Styling**: Tailwind CSS with custom design tokens for dark theme support
- **State Management**: React Query (@tanstack/react-query) for server state and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture

The server follows a **REST API** pattern built with Express.js:

- **Runtime**: Node.js with TypeScript and ES modules
- **Framework**: Express.js with middleware for JSON parsing, logging, and error handling
- **Storage Layer**: Abstracted storage interface with in-memory implementation (MemStorage)
- **Data Validation**: Zod schemas shared between client and server
- **API Design**: RESTful endpoints for video generation CRUD operations

## Data Storage Solutions

**Database Schema**: Designed for PostgreSQL with Drizzle ORM:
- `video_generations` table: Stores generation requests, status, URLs, and metadata
- `users` table: Basic user authentication structure
- **Current Implementation**: In-memory storage for development/testing
- **Production Ready**: Configured for PostgreSQL with Neon Database integration

## Authentication and Authorization

**Planned Authentication**: Basic user system with:
- Username/password authentication
- Session management with connect-pg-simple
- User-specific video generation history
- **Current State**: Schema defined but authentication not implemented

## External Dependencies

### Core Technologies
- **Database**: PostgreSQL (via @neondatabase/serverless)
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **HTTP Client**: Axios for API requests
- **Development**: TSX for TypeScript execution, ESBuild for production builds

### AI/Video Generation Services
- **Leonardo AI**: Image generation service (leonardo_task_id field suggests integration)
- **Hailuo AI**: Video generation service (hailuo_task_id field suggests integration)
- **Processing Pipeline**: Two-stage generation (image → video) with external task tracking

### UI/UX Libraries
- **Component Library**: Comprehensive Radix UI component collection
- **Icons**: Lucide React icon library
- **Date Handling**: date-fns for timestamp formatting
- **Utilities**: clsx and class-variance-authority for conditional styling

### Development Tools
- **Replit Integration**: Specialized plugins for Replit environment
- **Error Handling**: Runtime error overlay for development
- **Code Analysis**: Cartographer for development insights
# STAR Solutions - Full-Stack Web Application

## Overview

STAR Solutions is a modern full-stack web application built with React and Express, featuring a corporate landing page with authentication and a dashboard for application management. The application uses PostgreSQL with Drizzle ORM for data persistence and implements session-based authentication with Active Directory integration capabilities.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack React Query for server state management
- **UI Components**: Shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Build Tool**: Vite for development and production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Session Management**: Express sessions with PostgreSQL storage
- **Authentication**: Mock Active Directory integration (expandable to real AD)
- **Development**: Hot module replacement with Vite middleware integration

### Database Architecture
- **Database**: PostgreSQL (configured for production)
- **ORM**: Drizzle ORM with TypeScript schema definitions
- **Migrations**: Drizzle Kit for schema management
- **Connection**: Neon Database serverless driver for cloud deployment

## Key Components

### Authentication System
- **Session-based authentication** with secure HTTP-only cookies
- **Active Directory integration** (currently mocked for development)
- **Protected routes** with automatic redirect for unauthorized access
- **User management** with profile information storage

### Database Schema
```typescript
// Users table with AD-compatible fields
users: {
  id: serial primary key
  username: text unique
  displayName: text
  email: text
  department: text
  lastLogin: timestamp
  isActive: boolean
}

// Sessions table for authentication
sessions: {
  id: text primary key
  userId: integer (foreign key)
  expiresAt: timestamp
}
```

### UI/UX Design
- **Corporate branding** with orange/purple gradient theme
- **Responsive design** with mobile-first approach
- **Accessibility** features with proper ARIA labels
- **Modern animations** and smooth transitions
- **Component-based architecture** with reusable UI elements

## Data Flow

1. **Landing Page**: Users arrive at corporate homepage with contact form
2. **Authentication**: Login modal triggers AD authentication and session creation
3. **Dashboard Access**: Authenticated users access application dashboard
4. **Session Management**: Automatic session cleanup and validation
5. **Contact Form**: Non-authenticated users can submit contact inquiries

## External Dependencies

### Frontend Dependencies
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/***: Accessible UI component primitives
- **wouter**: Lightweight React router
- **tailwindcss**: Utility-first CSS framework
- **lucide-react**: Icon library

### Backend Dependencies
- **drizzle-orm**: Type-safe ORM with PostgreSQL support
- **@neondatabase/serverless**: Cloud PostgreSQL connection driver
- **express-session**: Session middleware for Express
- **connect-pg-simple**: PostgreSQL session store
- **zod**: Runtime type validation

### Development Dependencies
- **vite**: Build tool and development server
- **typescript**: Type checking and compilation
- **tsx**: TypeScript execution for development
- **esbuild**: Production build bundling

## Deployment Strategy

### Development Environment
- **Hot Module Replacement**: Vite dev server with Express middleware
- **Type Checking**: Real-time TypeScript validation
- **Database**: Local PostgreSQL or cloud connection
- **Session Storage**: In-memory fallback with PostgreSQL option

### Production Environment
- **Build Process**: Vite builds frontend, esbuild bundles backend
- **Static Assets**: Frontend compiled to `dist/public`
- **Server Bundle**: Backend compiled to `dist/index.js`
- **Database**: PostgreSQL with Drizzle migrations
- **Session Storage**: PostgreSQL-backed sessions with cleanup

### Environment Configuration
```bash
NODE_ENV=production|development
DATABASE_URL=postgresql://connection-string
SESSION_SECRET=secure-session-key
```

## Changelog

Changelog:
- June 18, 2025. Initial setup

## User Preferences

Preferred communication style: Simple, everyday language.
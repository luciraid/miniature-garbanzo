# Workshop Reports Management System

## Overview

This is a comprehensive workshop reports management system designed for technical teams to create, manage, and search aircraft workshop reports. The application features AI-powered PDF data extraction, natural language search capabilities, and a modern React-based user interface. The system allows technicians to efficiently document workshop findings, track repair statuses, and manage component inspections with automated data entry from PDF reports.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: shadcn/ui component library built on Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules for modern JavaScript features
- **API Design**: RESTful endpoints with structured error handling and logging middleware
- **File Handling**: Multer middleware for PDF upload processing with memory storage
- **Development**: Hot module replacement and development middleware integration

### Data Storage Solutions
- **Database**: PostgreSQL with Neon serverless hosting
- **ORM**: Drizzle ORM for type-safe database operations and schema management
- **Schema**: Strongly typed database schema with enums for standardized values
- **Migrations**: Drizzle Kit for database schema versioning and deployment
- **Connection**: Connection pooling with @neondatabase/serverless for optimal performance

### Authentication and Authorization
- **Session Management**: PostgreSQL-backed sessions using connect-pg-simple
- **User Roles**: Role-based access control with technician and admin roles
- **Security**: Environment-based configuration for database credentials

### AI Integration Architecture
- **PDF Processing**: OpenAI API integration for intelligent data extraction from PDF documents
- **Natural Language Search**: AI-powered query translation from natural language to SQL
- **Model**: GPT-5 for advanced text processing and data extraction capabilities
- **Structured Output**: JSON-based extraction with predefined schemas for workshop report fields

### Component Architecture
- **Design System**: Consistent component library with variant-based styling
- **Layout**: Sidebar navigation with responsive design patterns
- **Data Display**: Reusable table components with sorting and filtering capabilities
- **Forms**: Modular form components with validation and error handling
- **Search**: Dedicated AI search interface with example queries and result display

### Database Schema Design
- **Users Table**: User management with role-based permissions
- **Reports Table**: Core workshop reports with comprehensive tracking fields
- **PDF Imports Table**: Audit trail for imported PDF documents
- **Enums**: Standardized values for exit reasons, priorities, and statuses
- **Relationships**: Foreign key constraints ensuring data integrity

### API Structure
- **Reports CRUD**: Full create, read, update, delete operations for workshop reports
- **PDF Upload**: Multipart form handling with AI-powered data extraction
- **Search Endpoints**: Both traditional search and AI-powered natural language queries
- **Statistics**: Aggregated data endpoints for dashboard metrics
- **Error Handling**: Consistent error responses with proper HTTP status codes

## External Dependencies

### Core Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting for scalable data storage
- **OpenAI API**: GPT-5 integration for PDF data extraction and natural language processing

### Frontend Dependencies
- **Radix UI**: Accessible component primitives for consistent user experience
- **Lucide React**: Icon library for consistent visual elements
- **date-fns**: Date manipulation and formatting utilities
- **Wouter**: Lightweight routing library for single-page application navigation

### Backend Dependencies
- **Drizzle ORM**: Type-safe database operations with PostgreSQL
- **Multer**: File upload middleware for PDF processing
- **Express**: Web application framework for API development

### Development Tools
- **Vite**: Build tool with development server and hot module replacement
- **TypeScript**: Type safety across frontend and backend
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **ESBuild**: Fast JavaScript bundling for production builds

### Deployment Considerations
- **Environment Variables**: Secure configuration for database URLs and API keys
- **Build Process**: Optimized production builds with asset bundling
- **Static Assets**: Efficient serving of client-side resources
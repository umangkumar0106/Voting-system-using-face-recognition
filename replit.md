# FaceVotingSystem

## Overview

A secure face-verified voting platform built with React frontend and Express backend. The system enables biometric authentication through face recognition to ensure vote integrity. Users register with face enrollment, then must pass face verification before casting votes. Admins manage candidates, view results, and control voter access.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, bundled via Vite
- **Routing**: Wouter for client-side navigation
- **State Management**: TanStack React Query for server state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Face Recognition**: face-api.js for client-side face detection and descriptor extraction
- **Webcam**: react-webcam for capturing user photos
- **Charts**: Recharts for visualizing election results
- **Animations**: Framer Motion for UI transitions

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Authentication**: Passport.js with local strategy, session-based auth
- **Password Security**: Scrypt for password hashing with timing-safe comparison
- **Session Storage**: connect-pg-simple for PostgreSQL session storage
- **API Structure**: RESTful endpoints defined in shared routes with Zod validation

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` - defines users, candidates, and votes tables
- **Face Data**: Face descriptors stored as JSONB arrays in the users table
- **Migrations**: Drizzle Kit for schema management (`npm run db:push`)

### Authentication Flow
1. User registers with voter ID, email, password, and face enrollment
2. Face descriptor (128-float array) captured via webcam and stored
3. Login validates credentials via Passport local strategy
4. Vote casting requires real-time face verification matching stored descriptor
5. Role-based access control distinguishes admin and user capabilities

### Face Verification
- Models loaded from face-api.js CDN (ssdMobilenetv1, faceLandmark68Net, faceRecognitionNet)
- Euclidean distance comparison between stored and live face descriptors
- Threshold-based matching (typically 0.6 for face-api.js descriptors)

### Build System
- Development: `npm run dev` runs tsx for hot-reload
- Production: Custom build script bundles server with esbuild, client with Vite
- Output: `dist/` directory with `index.cjs` server and `public/` client assets

## External Dependencies

### Database
- PostgreSQL via `DATABASE_URL` environment variable
- Drizzle ORM for queries and schema management
- connect-pg-simple for session persistence

### Face Recognition (Client-side)
- face-api.js models loaded from `https://justadudewhohacks.github.io/face-api.js/models`
- No server-side ML processing required

### UI Libraries
- Radix UI primitives for accessible components
- Lucide React for icons
- Embla Carousel for carousel functionality
- Vaul for drawer component

### Development Tools
- Replit-specific Vite plugins for development experience
- TypeScript with strict mode enabled
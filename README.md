# GetClient - Freelance Marketplace Mobile Application

A production-grade mobile freelance marketplace application built with React Native (Expo), Node.js/Express backend, and Supabase as the database and authentication service.

## 📋 Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Security & RLS](#security--rls)
- [Deployment](#deployment)
- [Future Enhancements](#future-enhancements)

## ✨ Features

### Core Features
- **User Authentication**: Email/password authentication via Supabase
- **Role-based System**: Support for Clients and Freelancers
- **Job Marketplace**: Create, publish, and discover jobs
- **Proposal System**: Submit, review, and manage proposals
- **Contract Management**: Automated contract creation on proposal acceptance
- **Real-time Messaging**: Chat between clients and freelancers via Supabase Realtime
- **Notifications**: In-app notifications for all marketplace events
- **Job Lifecycle**: Controlled state machine (draft → published → in_progress → completed)
- **Search & Filtering**: Advanced job discovery with filters
- **Pagination**: Efficient data loading for scalability

### Security Features
- **Row Level Security (RLS)**: Database-level access control
- **Token-based Authentication**: Secure API access with JWT
- **Authorization Checks**: Backend validation on all operations
- **Rate Limiting**: API endpoint protection

### Performance Features
- **Pagination**: Limit-offset pagination for all list endpoints
- **Optimized Queries**: Indexed database queries for fast searches
- **Real-time Updates**: Minimal latency with Supabase subscriptions
- **Lazy Loading**: Mobile app loads data on demand

## 🏗️ Architecture

### System Design

```
┌─────────────────────────────────────────────────────────────┐
│                    Mobile App (React Native)                │
│  - Freelancer & Client Interfaces                          │
│  - Local State Management (Zustand)                         │
│  - Real-time Subscriptions                                 │
└──────────────────────────┬──────────────────────────────────┘
                           │ API Calls (HTTP)
                           │
┌──────────────────────────▼──────────────────────────────────┐
│              Backend API (Node.js/Express)                  │
│  - Route Handlers & Controllers                            │
│  - Business Logic & Validation                             │
│  - Authorization & RLS                                      │
│  - Service Layer (JobService, ProposalService, etc)        │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                 Supabase Backend                            │
│  ┌────────────────────────────────────────────────┐        │
│  │ • Authentication (Supabase Auth)               │        │
│  │ • Database (PostgreSQL)                        │        │
│  │ • Row Level Security Policies                  │        │
│  │ • Realtime Subscriptions                       │        │
│  │ • Stored Procedures & Functions                │        │
│  └────────────────────────────────────────────────┘        │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

1. **Authentication**: User signs up/in via Supabase Auth
2. **Profile Creation**: User profile stored with metadata
3. **Job Posting**: Client creates and publishes jobs
4. **Job Discovery**: Freelancer searches and filters jobs
5. **Proposals**: Freelancer submits proposals with pricing
6. **Contract**: Client accepts proposal → Contract created
7. **Messaging**: Real-time chat between parties
8. **Notifications**: Events trigger automatic notifications

## 📁 Project Structure

```
Get Client/
├── backend/                    # Node.js/Express API
│   ├── src/
│   │   ├── index.ts           # Main server entry
│   │   ├── lib/               # Core utilities
│   │   │   ├── supabase.ts    # Supabase client
│   │   │   └── api.ts         # API client setup
│   │   ├── middleware/
│   │   │   ├── auth.ts        # Authentication
│   │   │   └── pagination.ts  # Pagination
│   │   ├── routes/            # API route handlers
│   │   │   ├── auth.ts
│   │   │   ├── profiles.ts
│   │   │   ├── jobs.ts
│   │   │   ├── proposals.ts
│   │   │   ├── messages.ts
│   │   │   └── notifications.ts
│   │   ├── services/          # Business logic
│   │   │   ├── profileService.ts
│   │   │   ├── jobService.ts
│   │   │   ├── proposalService.ts
│   │   │   ├── messageService.ts
│   │   │   └── notificationService.ts
│   │   └── types/
│   │       └── index.ts       # TypeScript interfaces
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── mobile/                     # React Native (Expo) app
│   ├── src/
│   │   ├── navigation/
│   │   │   ├── RootNavigator.tsx
│   │   │   ├── AuthNavigator.tsx
│   │   │   └── AppNavigator.tsx
│   │   ├── screens/
│   │   │   ├── auth/          # Authentication screens
│   │   │   ├── freelancer/    # Freelancer screens
│   │   │   ├── client/        # Client screens
│   │   │   ├── jobs/          # Job detail screens
│   │   │   ├── chat/          # Messaging screens
│   │   │   ├── notifications/ # Notification screens
│   │   │   └── profile/       # Profile screens
│   │   ├── services/          # API services
│   │   │   ├── authService.ts
│   │   │   ├── profileService.ts
│   │   │   ├── jobService.ts
│   │   │   ├── proposalService.ts
│   │   │   ├── messageService.ts
│   │   │   └── notificationService.ts
│   │   ├── store/             # Zustand state management
│   │   │   ├── authStore.ts
│   │   │   ├── jobsStore.ts
│   │   │   └── notificationsStore.ts
│   │   ├── lib/
│   │   │   ├── supabase.ts
│   │   │   └── api.ts
│   │   └── types/
│   │       └── index.ts
│   ├── App.tsx
│   ├── index.ts
│   ├── package.json
│   ├── tsconfig.json
│   ├── app.json
│   └── .env.example
│
├── database/
│   └── schema.sql             # Complete database schema
│
└── shared/                    # Shared utilities (optional)
    └── types.ts               # Shared TypeScript types
```

## 🚀 Setup Instructions

### Prerequisites

- Node.js 16+
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Git

### Backend Setup

1. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your Supabase credentials
   ```

3. **Set environment variables**
   ```
   SUPABASE_URL=https://oerneanvzfkhcghhjxcu.supabase.co
   SUPABASE_ANON_KEY=sb_publishable__IceuGAA5Pugaj4dc_pU4Q_zt_k8VnC
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   PORT=3001
   NODE_ENV=development
   ```

4. **Deploy Database Schema**
   -Open Supabase SQL Editor
   - Copy entire content from `database/schema.sql`
   - Execute in Supabase dashboard

5. **Start development server**
   ```bash
   npm run dev
   ```
   Server will be available at `http://localhost:3001`

### Mobile App Setup

1. **Install dependencies**
   ```bash
   cd mobile
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env.local
   # Update with your backend URL
   ```

3. **Environment variables**
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://oerneanvzfkhcghhjxcu.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable__IceuGAA5Pugaj4dc_pU4Q_zt_k8VnC
   EXPO_PUBLIC_API_BASE_URL=http://localhost:3001/api/v1
   ```

4. **Start development server**
   ```bash
   npm start
   ```

5. **Run on device/emulator**
   ```bash
   # iOS
   npm run ios

   # Android
   npm run android

   # Web (for testing)
   npm run web
   ```

## 📡 API Documentation

### Base URL
```
http://localhost:3001/api/v1
```

### Authentication
All authenticated endpoints require:
```
Authorization: Bearer {access_token}
```

### Endpoints

#### Authentication
- `POST /auth/profile` - Create user profile
- `GET /auth/profile` - Get current user profile

#### Profiles
- `GET /profiles/:userId` - Get public profile
- `PUT /profiles/me/update` - Update profile
- `GET /profiles/me/skills` - Get user skills
- `POST /profiles/me/skills` - Add skill
- `DELETE /profiles/me/skills/:skillId` - Remove skill

#### Jobs
- `GET /jobs` - Get published jobs (with pagination)
- `GET /jobs/search` - Search jobs
- `GET /jobs/:id` - Get job details
- `POST /jobs` - Create job (draft)
- `PUT /jobs/:id` - Update job
- `POST /jobs/:id/publish` - Publish job
- `POST /jobs/:id/cancel` - Cancel job
- `GET /jobs/my-jobs/list` - Get client's jobs

#### Proposals
- `GET /proposals/job/:jobId` - Get job proposals (client)
- `GET /proposals/my-proposals/list` - Get freelancer proposals
- `GET /proposals/:id` - Get proposal details
- `POST /proposals/:jobId` - Submit proposal
- `POST /proposals/:id/accept` - Accept proposal
- `POST /proposals/:id/reject` - Reject proposal
- `POST /proposals/:id/withdraw` - Withdraw proposal

#### Messages
- `GET /messages/contracts/:contractId` - Get contract messages
- `GET /messages/chat-list/get` - Get chat conversations
- `GET /messages/unread-count/get` - Get unread count
- `POST /messages/contracts/:contractId` - Send message

#### Notifications
- `GET /notifications` - Get notifications
- `GET /notifications/unread-count/get` - Get unread count
- `PUT /notifications/:id/read` - Mark as read
- `PUT /notifications/mark-all/read` - Mark all as read

### Pagination
All list endpoints support pagination via query parameters:
- `page=1` (default)
- `limit=20` (default)

Response format:
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

## 🗄️ Database Schema

### Core Tables

#### profiles
- User profile information with role designation
- Stored fields: username, display_name, bio, avatar_url, rating, etc.

#### jobs
- Job listings with lifecycle state machine
- Status: draft → published → in_progress → completed/cancelled
- Indexed for fast searches and filtering

#### proposals
- Freelancer proposals for jobs
- Unique constraint: one proposal per freelancer per job
- Status tracking: pending → accepted/rejected/withdrawn

#### contracts
- Formal agreements created when proposal accepted
- Tracks contract parties, pricing, and deadlines
- Links proposals to job execution

#### messages
- Real-time communication between parties
- Associated with contracts only
- Tracks read status and timestamps

#### notifications
- Event-based notifications
- Types: proposal_submitted, proposal_accepted, new_message, etc.
- Read status tracking

#### user_skills
- Freelancer skill tags with endorsement counts
- Normalized design for scalability

### Key Indexes
- Job discovery: status, published_at, category, budget, deadline
- Message loading: contract_id, created_at
- Notification queries: user_id, is_read

## 🔒 Security & RLS (Row Level Security)

### RLS Policies Implemented

**Profiles**
- All users can read profiles
- Users can only update their own profile

**Jobs**
- Published jobs visible to all
- Draft jobs visible only to creator
- Only client can publish/edit own jobs

**Proposals**
- Visible to freelancer who created and job client
- Freelancer can only modify pending proposals

**Messages**
- Visible only to message parties
- Write access only to sender

**Notifications**
- Users can only view their own notifications
- System only creates (via stored procedures)

**Contracts**
- Only contract parties can view
- Cannot be created directly (only via accept_proposal)

### Backend Authorization
Even if RLS is bypassed, backend validates:
- User's role (client/freelancer)
- Resource ownership
- Business logic constraints
- Job states before transitions

## 🚀 Deployment

### Deploy Backend to Production

#### Option 1: Heroku
1. Create Heroku account and app
2. Connect GitHub repository
3. Set environment variables in Heroku dashboard
4. Deploy

#### Option 2: Railway
1. Create Railway account
2. Connect GitHub repository
3. Configure environment variables
4. Deploy

#### Option 3: DigitalOcean/AWS
1. Create server instance
2. Install Node.js and npm
3. Clone repository and install dependencies
4. Configure PM2 or systemd for process management
5. Set up Nginx reverse proxy
6. Configure SSL certificates

### Deploy Mobile App

#### iOS (Apple App Store)
1. Build with EAS: `eas build --platform ios`
2. Sign with Apple certificates
3. Submit to App Store

#### Android (Google Play Store)
1. Build with EAS: `eas build --platform android`
2. Sign with Android keystore
3. Submit to Play Store

#### Expo (Quick Testing)
```bash
eas build --platform all
# Creates production builds for iOS and Android
```

## 🔮 Future Enhancements

### Monetization
- Payment gateway integration (Stripe, bKash, Nagad)
- Commission-based transaction model (5-10% platform fee)
- Escrow system for fund security
- Invoice generation

### AI & Recommendations
- Job recommendation engine
- Freelancer matching algorithm
- Spam/fraud detection
- Automated dispute resolution

### Advanced Features
- Portfolio gallery for freelancers
- Time tracking and invoicing
- Milestone-based payments
- Portfolio reviews and testimonials
- Admin dashboard
- Analytics and reporting

### Scalability
- CDN for media assets
- Caching layer (Redis)
- Message queue (Bull/RabbitMQ)
- Microservices architecture
- Global server regions

### Mobile Features
- Offline support
- Push notifications
- Image/file uploads
- Video call integration
- Smartphone app store distribution

## 📝 Development Workflow

### Adding a New Feature

1. **Database Schema**: Update `database/schema.sql`
2. **Backend Service**: Create service in `backend/src/services/`
3. **API Route**: Add route in `backend/src/routes/`
4. **Mobile Service**: Create service in `mobile/src/services/`
5. **Mobile Store**: Update Zustand store if needed
6. **Mobile Screen**: Create screen component
7. **Test**: Test authentication and RLS

### Code Standards

- TypeScript strict mode enabled
- Consistent naming conventions
- Security validation on all inputs
- Backend validation even with frontend validation
- Proper error handling and logging

## 🤝 Contributing

To contribute to GetClient:

1. Create a feature branch
2. Make changes following coding standards
3. Test thoroughly
4. Submit pull request
5. Code review and merge

## 📄 License

This project is open source and available under the MIT License.

## 📧 Support

For issues or questions:
- Check existing GitHub issues
- Create new issue with detailed description
- Contact development team

---

**GetClient** - Building the future of freelance marketplaces 🚀

# Architecture & Design Decisions

## System Architecture Overview

### Three-Tier Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   PRESENTATION LAYER                    │
│              React Native Mobile App (Expo)              │
│  - Freelancer & Client interfaces                       │
│  - Local state management (Zustand)                      │
│  - Real-time subscriptions                              │
└──────────────────────────┬──────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────┐
│                  APPLICATION LAYER                      │
│            Node.js/Express Backend API                  │
│  - Route handlers & middleware                          │
│  - Business logic & validation                          │
│  - Authorization & RLS enforcement                      │
│  - Service layer pattern                                │
│  - Error handling & logging                             │
└──────────────────────────┬──────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────┐
│                    DATA LAYER                           │
│              Supabase (BaaS Platform)                   │
│  - PostgreSQL Database                                  │
│  - Authentication (Supabase Auth)                       │
│  - Row Level Security (RLS)                             │
│  - Real-time Subscriptions                              │
│  - Stored Procedures                                     │
└─────────────────────────────────────────────────────────┘
```

## Design Patterns

### 1. Service Layer Pattern

**File**: `backend/src/services/jobService.ts`

```
Route Handler → Service Method → Database Query
```

Benefits:
- Separation of concerns
- Reusable business logic
- Easy to test
- Consistent error handling

Example:
```typescript
// Route handler calls service
router.post('/jobs', authMiddleware, async (req, res) => {
  const job = await JobService.createJob(clientId, req.body);
  res.status(201).json({ data: job });
});

// Service contains logic
static async createJob(clientId, data) {
  // Validation
  // Database operation
  // Error handling
  return job;
}
```

### 2. State Management Pattern (Zustand)

**File**: `mobile/src/store/authStore.ts`

Central state management with minimal boilerplate:
```typescript
const useAuthStore = create((set, get) => ({
  // State
  user: null,
  
  // Actions
  signIn: async (email, password) => {
    set({ loading: true });
    try {
      const user = await AuthService.signIn(email, password);
      set({ user, loading: false });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  }
}));

// Usage in components
const { user, signIn } = useAuthStore();
```

### 3. Real-time Subscription Pattern

**File**: `mobile/src/services/notificationService.ts`

```typescript
static subscribeToNotifications(userId, callback) {
  return supabase
    .channel(`user_notifications_${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`
      },
      (payload) => callback(payload.new)
    )
    .subscribe();
}
```

## Data Flow Patterns

### Job Creation Flow
```
1. Client submits job form (Mobile)
   ↓
2. API sends POST /jobs (Backend)
   ↓
3. Backend validates input
   ↓
4. JobService.createJob() inserts row
   ↓
5. Database triggers updated_at timestamp
   ↓
6. Response returns to mobile
   ↓
7. Store updates with new job
   ↓
8. UI re-renders
```

### Real-time Messaging Flow
```
1. Sender types message (Mobile)
   ↓
2. API sends POST /messages (Backend)
   ↓
3. Backend inserts message & creates notification
   ↓
4. Database change detected by Realtime
   ↓
5. Subscribed clients receive update
   ↓
6. Message appears in chat instantly
```

### Proposal Acceptance Flow
```
1. Client clicks "Accept Proposal" (Mobile)
   ↓
2. API calls POST /proposals/{id}/accept (Backend)
   ↓
3. Backend calls RPC accept_proposal stored procedure
   ↓
4. Procedure creates contract + updates proposal
   ↓
5. Notification created for freelancer
   ↓
6. Job status changed to in_progress
   ↓
7. Chat room opened automatically
   ↓
8. Both parties see updates
```

## Database Design Decisions

### 1. Job Lifecycle State Machine

**Why implemented as enum**:
```sql
CREATE TYPE job_status AS ENUM (
  'draft', 'published', 'in_review', 
  'in_progress', 'delivered', 'completed', 'cancelled'
);
```

Benefits:
- Type safety
- Prevents invalid states
- Database enforces consistency
- Easier queries with specific states

### 2. Denormalized Fields

**Example**: `jobs.proposal_count`, `jobs.has_proposals`

Benefits:
- Faster queries (no JOIN needed)
- Real-time UI updates
- Reduced database load

Trade-offs:
- Extra UPDATE operations
- Must maintain consistency
- More storage

### 3. Unique Constraints for Duplicates

```sql
ALTER TABLE proposals
ADD UNIQUE(job_id, freelancer_id);
```

Ensures:
- One proposal per freelancer per job
- Database-level enforcement
- Prevents race conditions

### 4. Soft Deletes (Optional Implementation)

For future consideration:
```sql
-- Instead of DELETE, set deleted_at
ALTER TABLE jobs ADD COLUMN deleted_at TIMESTAMP;

-- Filter in queries
WHERE deleted_at IS NULL
```

Advantages:
- Data recovery
- Audit trail
- Historical tracking

## Security Architecture

### Authentication Flow
```
1. User (Supabase Auth) → Email/Password
2. Supabase generates JWT token
3. Token sent with every API request
4. Backend validates token
5. User ID extracted from token
6. Used in all queries
```

### Authorization Flow
```
1. Extract user_id from token
2. Check if user owns resource
3. Verify role (client/freelancer)
4. Check business logic constraints
5. Database RLS final check
```

### RLS Policies

**Jobs Table Example**:
```sql
-- Published jobs visible to all
CREATE POLICY jobs_published_visible ON jobs
FOR SELECT USING (status = 'published' OR client_id = auth.uid());

-- Only client can publish own jobs
CREATE POLICY jobs_client_can_update_own ON jobs
FOR UPDATE USING (client_id = auth.uid());
```

### Defense Layers

```
Layer 1: Rate Limiting (Express)
         ↓
Layer 2: Token Validation (Auth Middleware)
         ↓
Layer 3: Authorization Check (Backend Service)
         ↓
Layer 4: RLS Policy (Database)
         ↓
Layer 5: Input Validation (Zod/Manual)
```

## Scalability Decisions

### 1. Pagination Over Full Load

```typescript
// Instead of:
const jobs = await db.jobs.findAll(); // ❌ Memory intensive

// Use pagination:
const jobs = await db.jobs.find()
  .limit(20)
  .offset((page - 1) * 20); // ✅ Efficient
```

### 2. Indexing Strategy

```sql
-- Frequently searched columns
CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_jobs_published_at ON jobs(published_at DESC);

-- Complex queries
CREATE INDEX idx_jobs_status_published ON jobs
  (status, published_at DESC) 
  WHERE status = 'published';

-- Message queries
CREATE INDEX idx_messages_contract_created ON messages
  (contract_id, created_at DESC);
```

### 3. Connection Pooling

Supabase auto-manages connection pool:
- Default: 10 connections
- Configurable in settings
- Automatic retry on failure

### 4. Caching Strategy (Future)

```
API Response → Redis Cache → Return
                     ↓
                  1 minute TTL
```

Example implementation:
```typescript
const cacheKey = `jobs:${jobId}`;
let job = await redis.get(cacheKey);

if (!job) {
  job = await db.jobs.findById(jobId);
  await redis.setex(cacheKey, 60, JSON.stringify(job));
}

return job;
```

## Mobile App Architecture

### Component Structure
```
App (Root)
├── RootNavigator
│   ├── AuthNavigator (Not authenticated)
│   │   ├── SignIn
│   │   ├── SignUp
│   │   └── RoleSelection
│   └── AppNavigator (Authenticated)
│       ├── FreelancerTabs
│       │   ├── HomeStack
│       │   ├── AppliedJobs
│       │   ├── ChatStack
│       │   ├── Notifications
│       │   └── Profile
│       └── ClientTabs
│           ├── MyJobsStack
│           ├── Proposals
│           ├── ChatStack
│           ├── Notifications
│           └── Profile
```

### State Management

```
Zustand Stores
├── useAuthStore (Auth state)
├── useJobsStore (Jobs list & details)
├── useNotificationsStore (Notifications)
└── Local component state (Forms, UI)
```

### Real-time Features

```
Supabase Channels
├── Messages (contract_${contractId})
├── Notifications (user_notifications_${userId})
└── Job updates (optional future enhancement)
```

## API Design Decisions

### RESTful Conventions

```
GET /jobs              → List jobs
GET /jobs/:id          → Get job details
POST /jobs             → Create job
PUT /jobs/:id          → Update job
DELETE /jobs/:id       → Delete job (future)

POST /jobs/:id/publish → Custom action (state change)
POST /proposals/:id/accept → Custom action
```

### Pagination Query Params

```
GET /jobs?page=1&limit=20

Response:
{
  data: [...],
  pagination: {
    page: 1,
    limit: 20,
    total: 100,
    totalPages: 5,
    hasNextPage: true
  }
}
```

### Error Response Format

```json
{
  "error": "Job not found",
  "code": 404,
  "timestamp": "2024-03-02T10:00:00Z"
}
```

## Performance Optimization Strategies

### Backend
- ✅ Query optimization with indexes
- ✅ Pagination for large datasets
- ✅ Caching headers for static responses
- ✅ Rate limiting to prevent abuse
- ✅ Async/await for non-blocking I/O

### Frontend
- ✅ Lazy loading of screens
- ✅ FlatList virtualization
- ✅ Image optimization
- ✅ Zustand for efficient state
- ✅ Memoization of components

### Database
- ✅ Strategic indexes
- ✅ RLS policies for security
- ✅ Connection pooling
- ✅ Stored procedures for complex logic

## Future Architecture Improvements

### 1. Microservices
- Separate auth, jobs, messaging services
- Independent scaling
- Docker containerization

### 2. Message Queue
- Bull.js/RabbitMQ for async tasks
- Email notifications
- Background processing

### 3. Caching Layer
- Redis for frequently accessed data
- Session caching
- Rate limit tracking

### 4. Search Engine
- Elasticsearch for advanced search
- Full-text search on job descriptions
- Faceted filtering

### 5. Analytics
- Track user behavior
- Monitor API performance
- Business insights dashboards

---

These architectural decisions provide a solid foundation for a scalable, secure, and maintainable freelance marketplace.

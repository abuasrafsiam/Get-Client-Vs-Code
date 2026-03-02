# GetClient - Developer Quick Reference

## 🚀 Quick Commands

### Setup & Installation
```bash
# One-command setup
bash setup.sh

# Manual setup
cd backend && npm install && cd ..
cd mobile && npm install && cd ..
```

### Running Locally
```bash
# Backend (Terminal 1)
cd backend
npm run dev  # Runs on http://localhost:3001

# Mobile (Terminal 2)  
cd mobile
npm start    # Choose iOS/Android/Web
```

### Building for Production
```bash
# Backend
cd backend
npm run build

# Mobile (iOS)
cd mobile
expo build:ios

# Mobile (Android)
cd mobile
expo build:android
```

## 📁 File Structure Quick Reference

```
backend/src/
  index.ts              ← Main server
  lib/supabase.ts       ← Supabase client
  middleware/auth.ts    ← Auth checks
  routes/
    jobs.ts             ← Job endpoints
    proposals.ts        ← Proposal endpoints
    messages.ts         ← Chat endpoints
  services/
    jobService.ts       ← Job business logic
    proposalService.ts  ← Proposal logic

mobile/src/
  navigation/
    AppNavigator.tsx    ← Main app navigation
    AuthNavigator.tsx   ← Auth navigation
  screens/
    auth/               ← Login/signup screens
    jobs/               ← Job screens
  services/
    jobService.ts       ← API calls for jobs
    proposalService.ts  ← API calls for proposals
  store/
    authStore.ts        ← Auth state (Zustand)
    jobsStore.ts        ← Jobs state
```

## 🔑 Important Credentials

**Keep these safe - Never commit to Git:**
```
SUPABASE_URL=https://oerneanvzfkhcghhjxcu.supabase.co
SUPABASE_ANON_KEY=sb_publishable__IceuGAA5Pugaj4dc_pU4Q_zt_k8VnC
SUPABASE_SERVICE_ROLE_KEY=<your-secret-key>
```

## 📡 API Endpoints (Quick Reference)

### Jobs
```
GET    /jobs                      Get all jobs
POST   /jobs                      Create job
PUT    /jobs/:id                  Update job
POST   /jobs/:id/publish          Publish job
GET    /jobs/:id                  Get job details
GET    /jobs/search?q=text        Search jobs
```

### Proposals
```
GET    /proposals/job/:jobId      Get job proposals
POST   /proposals/:jobId          Submit proposal
POST   /proposals/:id/accept      Accept proposal
POST   /proposals/:id/reject      Reject proposal
```

### Messages
```
GET    /messages/contracts/:id    Get messages
POST   /messages/contracts/:id    Send message
GET    /messages/chat-list/get    Get chats list
```

### Notifications
```
GET    /notifications             Get notifications
PUT    /notifications/:id/read    Mark as read
GET    /notifications/unread      Get unread count
```

## 🔐 Authentication Flow

1. **Sign Up**
   ```
   POST /auth/signup (Supabase)
   → Verify email
   → POST /auth/profile (Create profile)
   ```

2. **Sign In**
   ```
   POST /auth/signin (Supabase)
   → Get JWT token
   → Send token with Authorization header
   ```

3. **API Call**
   ```
   GET /jobs
   Header: Authorization: Bearer {jwt_token}
   ```

## 🗄️ Database Quick Reference

### Key Tables
```sql
profiles      -- User info
jobs          -- Job listings
proposals     -- Freelancer proposals
contracts     -- Accepted proposals
messages      -- Chat messages
notifications -- Event notifications
```

### Common Queries
```sql
-- Get all published jobs
SELECT * FROM jobs WHERE status = 'published' 
ORDER BY published_at DESC;

-- Get freelancer's proposals
SELECT * FROM proposals WHERE freelancer_id = 'user_id';

-- Get unread messages
SELECT * FROM messages WHERE receiver_id = 'user_id' 
AND is_read = false;
```

## 🎯 Common Development Tasks

### Add New Job Status
1. Update `CREATE TYPE job_status` in schema.sql
2. Run SQL: `ALTER TYPE job_status ADD VALUE 'new_status'`
3. Update TypeScript: `type JobStatus = 'new_status' | ...`
4. Handle in API logic

### Add New Endpoint
1. Create route handler in `routes/`
2. Add service method in `services/`
3. Import route in `index.ts`
4. Add to router: `app.use('/jobs', jobRoutes)`
5. Test with curl/Postman

### Add Message Type
1. Add to `CREATE TYPE notification_type` in schema
2. Create trigger for new type
3. Handle in mobile NotificationService
4. Add UI handling in component

## 🧪 Testing Quickly

### Test Authentication
```bash
curl -X POST http://localhost:3001/api/v1/auth/profile \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "username": "testuser",
    "display_name": "Test User",
    "role": "freelancer"
  }'
```

###Test Job Creation
```bash
curl -X POST http://localhost:3001/api/v1/jobs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "Build Website",
    "description": "Need a website",
    "budget_min": 1000,
    "budget_max": 2000,
    "deadline_date": "2024-04-02T23:59:59Z"
  }'
```

## 🐛 Debugging Tips

### Backend Debugging
```bash
# Enable verbose logging
DEBUG=* npm run dev

# Check database
psql postgresql://user:pass@host/db

# View logs
docker logs -f getclient-api
```

### Mobile Debugging
```bash
# Enable remote JS debugging
# React Native DevTools in terminal

# Check network requests
# DevTools > Network tab
```

### Supabase Issues
```sql
-- Check users
SELECT * FROM auth.users;

-- Check RLS
SELECT * FROM pg_policies WHERE tablename = 'jobs';

-- Monitor connections
SELECT * FROM pg_stat_activity;
```

## 📦 Environment Variables

### Backend (.env)
```
SUPABASE_URL=https://...
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
PORT=3001
NODE_ENV=development
```

### Mobile (.env.local)
```
EXPO_PUBLIC_SUPABASE_URL=https://...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
EXPO_PUBLIC_API_BASE_URL=http://localhost:3001/api/v1
```

## 🚨 Common Issues & Solutions

### "Token invalid"
- Check token expiration
- Verify Supabase credentials
- Check Authorization header format

### "Job not found"
- Verify job ID
- Check job status (draft jobs hidden)
- Ensure user has access via RLS

### "Duplicate proposal"
- User already proposed for this job
- Check proposals table
- Use proposal update instead

### "Real-time messages not arriving"
- Verify Realtime enabled in Supabase
- Check WebSocket connection
- Refresh app subscription

## 📈 Performance Checklist

Before deploying:
- [ ] All indexes created
- [ ] Pagination implemented
- [ ] RLS policies verified
- [ ] Rate limiting enabled
- [ ] Environment variables set
- [ ] Database backed up
- [ ] Error handling complete
- [ ] No console errors
- [ ] Mobile app tested
- [ ] Backend health check passing

## 🔗 Quick Links

- **Supabase Dashboard**: https://app.supabase.com
- **Backend**: http://localhost:3001
- **Mobile**: Built with Expo
- **Docs**: See README.md

## 💡 Pro Tips

1. **Use Supabase SQL Editor** to test queries interactively
2. **Check RLS policies** when data access fails
3. **Enable query logging** for performance analysis
4. **Use indexes** for frequently filtered columns
5. **Test with multiple user roles** for authorization
6. **Monitor subscription limits** in mobile app
7. **Clear app cache** if UI doesn't update
8. **Use pagination** to avoid loading large datasets

## 🆘 Getting Help

1. **Check API_TESTING.md** for detailed endpoint docs
2. **Review ARCHITECTURE.md** for design decisions
3. **See DATABASE_SETUP.md** for schema details
4. **Check logs** - most issues are in error messages
5. **Test RLS** - many issues are permission-related

## ⚡ Performance Tips

### Database
- Use pagination (limit 20-50 items)
- Add indexes for WHERE clauses
- Use RLS instead of app-level checks

### API
- Return only needed fields
- Compress responses (gzip)
- Cache static data

### Mobile
- Lazy load screens
- Virtualize long lists
- Optimize images
- Clear old notifications

## 🎓 Learning Path

1. Set up locally with `setup.sh`
2. Read IMPLEMENTATION_SUMMARY.md
3. Study ARCHITECTURE.md
4. Review database schema
5. Test APIs with API_TESTING.md
6. Make small changes
7. Deploy to production

---

**Keep this handy while developing GetClient!** 🚀

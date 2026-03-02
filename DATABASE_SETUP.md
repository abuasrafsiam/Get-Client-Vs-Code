## Database Implementation Guide

### Supabase Setup (Step-by-Step)

#### 1. Create Supabase Project
- Go to https://supabase.com
- Click "New Project"
- Configure:
  - Database password
  - Region (closest to users)
  - Billing plan (free for development)
- Wait for project initialization (2-3 minutes)

#### 2. Deploy Schema
- Open SQL Editor in Supabase Dashboard
- Create new query
- Copy entire content from `database/schema.sql`
- Paste and run
- Verify all tables created: `SELECT tablename FROM pg_tables WHERE schemaname='public';`

#### 3. Verify RLS Policies
```sql
SELECT schemaname, tablename, policyname 
FROM pg_policies 
WHERE schemaname = 'public' 
ORDER BY tablename;
```

#### 4. Test Authentication
- Go to Authentication > Users section
- Try creating a user via app signup
- Verify user appears in dashboard

#### 5. Enable Realtime
- Go to Replication > Publications
- Ensure `supabase_realtime` publication includes:
  - messages table
  - notifications table

#### 6. Initial Data Setup (Optional)

```sql
-- Create sample skills
INSERT INTO skills (name, category) VALUES
('React', 'Frontend'),
('Node.js', 'Backend'),
('TypeScript', 'Language'),
('Mobile Development', 'Frontend'),
('UI/UX Design', 'Design'),
('Project Management', 'Management');

-- Create sample categories  
INSERT INTO jobs (client_id, title, description, budget_min, budget_max, deadline_date, category, status)
VALUES (...) 
-- Requires valid client_id from auth.users
```

### Database Monitoring

#### Check Performance
```sql
-- Slow queries
SELECT query, calls, mean_time 
FROM pg_stat_statements 
ORDER BY mean_time DESC 
LIMIT 10;

-- Table sizes
SELECT schemaname, tablename, 
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) 
FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Index usage
SELECT schemaname, tablename, indexname, idx_scan 
FROM pg_stat_user_indexes 
ORDER BY idx_scan DESC;
```

#### Monitor Growth
```sql
-- Row counts
SELECT tablename, n_live_tup 
FROM pg_stat_user_tables 
ORDER BY n_live_tup DESC;

-- Check auth users
SELECT COUNT(*) FROM auth.users;

-- Check job postings
SELECT COUNT(*) FROM jobs WHERE status = 'published';
```

### Backup Strategy

#### Automated Backups
- Supabase automatic daily backups (7-day retention)
- Available in Database Settings > Backups

#### Manual Backups
```bash
# Export using Supabase CLI
supabase db pull --db-url postgresql://... > backup.sql

# Or using psql
pg_dump postgresql://user:pass@host/db > backup.sql
```

#### Restoration
```bash
# Restore database
psql postgresql://user:pass@host/db < backup.sql
```

### Scaling Database

#### When to Scale
- > 100K jobs
- > 50K active users
- Slow query response (> 100ms)
- High concurrent connections

#### Scaling Steps
1. **Supabase Dashboard** > Billing > Upgrade plan
2. Select Professional or Business plan
3. Database resources auto-scale
4. No downtime required

#### Optimization Before Scaling
```sql
-- Analyze queries
EXPLAIN ANALYZE
SELECT * FROM jobs WHERE status = 'published'
ORDER BY published_at DESC LIMIT 20;

-- Create missing indexes
CREATE INDEX idx_jobs_status_published 
ON jobs(status, published_at DESC) 
WHERE status = 'published';

-- Vacuum and analyze
VACUUM ANALYZE;
```

### Migration Checklist

Before going to production:

- [ ] All tables created successfully
- [ ] All indexes present
- [ ] RLS policies enabled on all tables
- [ ] Stored procedures working
- [ ] Triggers functioning
- [ ] Realtime configured
- [ ] Backups tested
- [ ] Performance baseline established
- [ ] Authentication tested
- [ ] API connections verified

### Creating Additional Environments

#### Development
- Supabase project: `getclient-dev`
- Used for feature testing
- Reset data frequently

#### Staging
- Supabase project: `getclient-staging`
- Mirror of production
- Test before production deployment

#### Production
- Supabase project: `getclient-prod`
- Live user data
- Regular backups
- Monitoring enabled

### Troubleshooting

#### Connection Refused
- Check firewall settings
- Verify IP whitelisting in Supabase
- Confirm connection string format

#### RLS Policy Issues
```sql
-- Check policy details
SELECT * FROM pg_policies 
WHERE tablename = 'jobs';

-- Test policy
SET ROLE authenticated;
SET "auth.uid" = 'user-id';
SELECT * FROM jobs;
```

#### Query Timeout
```sql
-- Increase statement timeout
SET statement_timeout = '60s';

-- Check for long-running queries
SELECT query, state, query_start 
FROM pg_stat_activity 
WHERE state != 'idle';
```

### Database Maintenance

#### Weekly Tasks
- Monitor slow queries
- Check backup completion
- Review error logs

#### Monthly Tasks
- Analyze table statistics
- Update indexes
- Review storage usage
- Security audit

#### Quarterly Tasks
- Full database optimization
- Performance benchmarking
- Disaster recovery drill
- Capacity planning

## Success Indicators

✅ **Database Health Checks**
- All tables accessible
- Queries return results < 100ms
- Realtime subscriptions working
- RLS policies enforced
- Backups completing daily
- Zero data corruption
- Authentication functioning

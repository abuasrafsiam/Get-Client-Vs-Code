# GetClient Deployment Guide

## Production Deployment Checklist

### Pre-Deployment

- [ ] Database schema deployed to Supabase
- [ ] Environment variables configured
- [ ] Backend tested locally
- [ ] Mobile app tested on iOS/Android
- [ ] SSL certificates obtained (Let's Encrypt)
- [ ] Domain registered and configured

### Database Setup

```bash
# 1. In Supabase Dashboard
# - Create new project or use existing
# - Copy credentials to environment variables
# - Navigate to SQL Editor

# 2. Execute schema
# - Copy entire schema.sql
# - Paste into SQL editor
# - Run all queries

# 3. Verify tables and RLS
SELECT * FROM information_schema.tables WHERE table_schema = 'public';
SELECT * FROM pg_policies;
```

### Backend Deployment

#### Option 1: Docker (Recommended)

```bash
# Build image
docker build -t getclient-api:1.0.0 ./backend

# Run container
docker run -d \
  --name getclient-api \
  -p 3001:3001 \
  -e SUPABASE_URL=xxx \
  -e SUPABASE_ANON_KEY=xxx \
  -e SUPABASE_SERVICE_ROLE_KEY=xxx \
  getclient-api:1.0.0

# With Docker Compose
docker-compose up -d
```

#### Option 2: Railway

```bash
# 1. Connect GitHub repository
# 2. Create new project
# 3. Add Node.js service
# 4. Configure environment variables:
#    - SUPABASE_URL
#    - SUPABASE_ANON_KEY
#    - SUPABASE_SERVICE_ROLE_KEY
#    - NODE_ENV=production
# 5. Set build and start commands:
#    - Build: npm install && npm run build
#    - Start: node dist/index.js
# 6. Deploy
```

#### Option 3: Heroku

```bash
# 1. Install Heroku CLI
# 2. Login
heroku login

# 3. Create app
heroku create getclient-api

# 4. Set environment variables
heroku config:set SUPABASE_URL=xxx
heroku config:set SUPABASE_ANON_KEY=xxx
heroku config:set SUPABASE_SERVICE_ROLE_KEY=xxx
heroku config:set NODE_ENV=production

# 5. Deploy
git push heroku main
```

### Mobile App Deployment

#### iOS App Store

```bash
# 1. Create Apple Developer account
# 2. Create app in App Store Connect
# 3. Configure provisioning profiles

# 4. Build with EAS
eas build --platform ios --auto-submit

# 5. Monitor submission
eas submit --platform ios
```

#### Android Play Store

```bash
# 1. Create Google Play Developer account
# 2. Create app in Google Play Console

# 3. Build with EAS
eas build --platform android --auto-submit

# 4. Monitor submission
eas submit --platform android
```

#### Expo (Testing/Preview)

```bash
# Build for all platforms
eas build --platform all

# Create production build
eas build --auto-submit
```

### Post-Deployment

- [ ] Test all API endpoints
- [ ] Verify authentication flow
- [ ] Test job creation and proposals
- [ ] Verify real-time messaging
- [ ] Check notification system
- [ ] Test on iOS device
- [ ] Test on Android device
- [ ] Monitor error logs
- [ ] Set up uptime monitoring

### Monitoring & Logging

```bash
# View logs (Docker)
docker logs -f getclient-api

# View logs (Railway)
railway logs -s backend

# View logs (Heroku)
heroku logs --tail
```

### Backup & Recovery

```bash
# Supabase backup (automatic daily)
# - Accessible in Supabase dashboard
# - 7-day retention

# Manual backup
pg_dump postgresql://user:password@db.url/db_name > backup.sql
```

### Scaling

#### Horizontal Scaling
- Use load balancer (AWS ALB, Heroku routing)
- Deploy multiple container instances
- Database: Supabase handles auto-scaling

#### Vertical Scaling
- Increase server resources (CPU, RAM)
- Increase database connection pool
- Upgrade Supabase plan if needed

### Security Hardening

```bash
# 1. Update dependencies
npm update
npm audit fix

# 2. Enable HTTPS/SSL
# Configure in Nginx or load balancer

# 3. Set security headers
# Added in Express app:
app.use(helmet())

# 4. Enable rate limiting
# Configured in Express app

# 5. Monitor RLS policies
# Verify in Supabase dashboard

# 6. Regular security audits
npm audit
```

### Performance Optimization

1. **Database**
   - Verify all indexes are created
   - Monitor slow query logs
   - Optimize RLS policies

2. **API**
   - Enable gzip compression
   - Implement caching headers
   - Monitor response times

3. **Mobile App**
   - Implement image optimization
   - Use pagination
   - Lazy load components

### Version Management

```bash
# Tag releases
git tag -a v1.0.0 -m "Release version 1.0.0"
git push origin v1.0.0

# Create GitHub release
# Add changelog and download links
```

### Rollback Procedure

```bash
# Docker
docker stop getclient-api
docker run -d --name getclient-api-v2 \
  -p 3001:3001 \
  getclient-api:previous-version

# Railway
# Select previous deployment in dashboard
# Click "Rollback"

# Heroku
heroku releases
heroku rollback v3
```

## Troubleshooting

### Database Connection Issues
```bash
# Test connection
psql postgresql://user:password@host/db

# Check Supabase status
# Visit Supabase dashboard > Database section
```

### Authentication Issues
```bash
# Verify Supabase credentials
echo $SUPABASE_URL
echo $SUPABASE_ANON_KEY

# Check auth table
SELECT * FROM auth.users;
```

### High Latency
- Check network connection
- Monitor Supabase CPU usage
- Increase server resources
- Optimize database queries

### Real-time Messages Not Syncing
- Verify Realtime is enabled in Supabase
- Check WebSocket connection
- Clear app cache and restart

## Support & Resources

- Supabase Docs: https://supabase.com/docs
- Vercel Deployment: https://vercel.com/docs
- Railway Docs: https://docs.railway.app
- Heroku Documentation: https://devcenter.heroku.com
- EAS Build: https://docs.expo.dev/build/introduction/

# API Testing Guide

## Using Postman/Insomnia

### Setup Collection

1. Create new Collection: "GetClient API"
2. Create Environment Variable:
   ```
   base_url: http://localhost:3001/api/v1
   token: {auth_token}
   ```

## Test Scenarios

### 1. Authentication Flow

#### Create Account
```
POST {{base_url}}/auth/profile
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "username": "john_freelancer",
  "display_name": "John Doe",
  "role": "freelancer",
  "bio": "Experienced React developer",
  "location": "Dhaka, Bangladesh"
}
```

#### Expected Response (201 Created)
```json
{
  "data": {
    "id": "user-id",
    "username": "john_freelancer",
    "display_name": "John Doe",
    "role": "freelancer",
    "bio": "Experienced React developer",
    "created_at": "2024-03-02T10:00:00Z"
  },
  "message": "Profile created successfully"
}
```

### 2. Job Management

#### Create Job (Client)
```
POST {{base_url}}/jobs
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "title": "Build React Native App",
  "description": "Need mobile app for marketplace",
  "budget_min": 2000,
  "budget_max": 5000,
  "deadline_date": "2024-04-02T23:59:59Z",
  "category": "Mobile Development",
  "required_skills": ["React Native", "TypeScript"]
}
```

#### Publish Job
```
POST {{base_url}}/jobs/{jobId}/publish
Authorization: Bearer {{token}}
```

#### Get Job Details
```
GET {{base_url}}/jobs/{jobId}
Authorization: Bearer {{token}}
```

#### Search Jobs
```
GET {{base_url}}/jobs/search?q=React&category=Frontend&limit=20&page=1
Authorization: Bearer {{token}}
```

### 3. Proposal Management

#### Submit Proposal (Freelancer)
```
POST {{base_url}}/proposals/{jobId}
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "price": 3500,
  "duration_days": 21,
  "description": "I have 5+ years of React Native experience..."
}
```

#### Expected Response (201 Created)
```json
{
  "data": {
    "id": "proposal-id"
  },
  "message": "Proposal submitted successfully"
}
```

#### Get Job Proposals (Client)
```
GET {{base_url}}/proposals/job/{jobId}?page=1&limit=10
Authorization: Bearer {{token}}
```

#### Accept Proposal
```
POST {{base_url}}/proposals/{proposalId}/accept
Authorization: Bearer {{token}}
```

Expected Response: Contract created with contract ID

#### Reject Proposal
```
POST {{base_url}}/proposals/{proposalId}/reject
Authorization: Bearer {{token}}
```

### 4. Messaging

#### Get Contract Messages
```
GET {{base_url}}/messages/contracts/{contractId}?page=1&limit=30
Authorization: Bearer {{token}}
```

#### Send Message
```
POST {{base_url}}/messages/contracts/{contractId}?receiverId={userId}
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "content": "I have started working on the project. Here's the initial design..."
}
```

#### Get Chat List
```
GET {{base_url}}/messages/chat-list/get?page=1&limit=10
Authorization: Bearer {{token}}
```

#### Get Unread Count
```
GET {{base_url}}/messages/unread-count/get
Authorization: Bearer {{token}}
```

### 5. Notifications

#### Get Notifications
```
GET {{base_url}}/notifications?page=1&limit=20&unreadOnly=false
Authorization: Bearer {{token}}
```

#### Mark as Read
```
PUT {{base_url}}/notifications/{notificationId}/read
Authorization: Bearer {{token}}
```

#### Mark All as Read
```
PUT {{base_url}}/notifications/mark-all/read
Authorization: Bearer {{token}}
```

#### Get Unread Count
```
GET {{base_url}}/notifications/unread-count/get
Authorization: Bearer {{token}}
```

### 6. Profile Management

#### Get Own Profile
```
GET {{base_url}}/auth/profile
Authorization: Bearer {{token}}
```

#### Update Profile
```
PUT {{base_url}}/profiles/me/update
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "display_name": "John Developer",
  "bio": "Full-stack developer with 10 years experience",
  "location": "Dhaka, Bangladesh"
}
```

#### Get User Profile (Public)
```
GET {{base_url}}/profiles/{userId}
Authorization: Bearer {{token}}
```

#### Add Skill (Freelancer)
```
POST {{base_url}}/profiles/me/skills
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "skillName": "React Native"
}
```

#### Get User Skills
```
GET {{base_url}}/profiles/me/skills
Authorization: Bearer {{token}}
```

## Common Error Responses

### 400 Bad Request
```json
{
  "error": "Missing required fields: title, description"
}
```

### 401 Unauthorized
```json
{
  "error": "Invalid or missing token"
}
```

### 403 Forbidden
```json
{
  "error": "Unauthorized: Not part of this contract"
}
```

### 404 Not Found
```json
{
  "error": "Job not found"
}
```

### 409 Conflict
```json
{
  "error": "You have already submitted a proposal for this job"
}
```

### 429 Too Many Requests
```json
{
  "error": "Too many requests, please try again later"
}
```

## Performance Testing

### Load Testing with Artillery

1. Install Artillery:
```bash
npm install -g artillery
```

2. Create load test file (load-test.yml):
```yaml
config:
  target: "http://localhost:3001/api/v1"
  phases:
    - duration: 60
      arrivalRate: 10
      name: "Warm up"
    - duration: 120
      arrivalRate: 50
      name: "Ramp up"

scenarios:
  - name: "Job Search"
    flow:
      - get:
          url: "/jobs?limit=20&page=1"
          headers:
            Authorization: "Bearer {{token}}"
```

3. Run test:
```bash
artillery run load-test.yml
```

### Monitoring Response Times

Check backend logs for response times:
```bash
npm run dev  # Check console output
```

## Integration Testing

### Test Complete Job Lifecycle

```bash
# 1. Create client account
POST /auth/profile (client role)

# 2. Create and publish job
POST /jobs
POST /jobs/{jobId}/publish

# 3. Create freelancer account
POST /auth/profile (freelancer role)

# 4. Submit proposal
POST /proposals/{jobId}

# 5. Client accepts proposal
POST /proposals/{proposalId}/accept

# 6. Exchange messages
POST /messages/contracts/{contractId}

# 7. Check notifications
GET /notifications

# 8. Complete contract (future)
POST /contracts/{contractId}/complete
```

## Debugging Tips

### Enable Request Logging
Set `DEBUG=*` environment variable:
```bash
DEBUG=* npm run dev
```

### Check Database Directly
Use Supabase SQL Editor:
```sql
SELECT * FROM jobs WHERE id = 'job-id';
SELECT * FROM proposals WHERE job_id = 'job-id';
SELECT * FROM messages WHERE contract_id = 'contract-id';
SELECT * FROM notifications WHERE user_id = 'user-id';
```

### Verify RLS Policies
```sql
SELECT * FROM pg_policies WHERE tablename = 'jobs';
```

### Check Real-time Status
In Supabase Dashboard > Replication > Publications
- Verify tables are published
- Check message lag
- Monitor subscriptions

## Test Data Management

### Reset Development Database

⚠️ **Warning**: This deletes all data!

```bash
# Via Supabase dashboard
# Project Settings > Database > Dangerous Zone > Reset Database

# Or via SQL
DELETE FROM messages;
DELETE FROM notifications;
DELETE FROM contracts;
DELETE FROM proposals;
DELETE FROM jobs;
DELETE FROM user_skills;
DELETE FROM profiles;
```

### Seed Test Data

```bash
# Create sample users (manually via dashboard or API)
# Create sample jobs
# Create sample proposals
# Create contracts
```

## Browser DevTools

### Monitor API Calls
1. Open DevTools (F12)
2. Go to Network tab
3. Trigger actions in app
4. Check request/response headers
5. Verify status codes (200, 201, 401, etc)

### WebSocket Monitoring
1. Go to Network tab in DevTools
2. Filter for WS (WebSocket)
3. Click on connection
4. Monitor real-time messages

## Continuous Integration

Automate testing with GitHub Actions:

```yaml
name: API Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm install
      - run: npm run lint
      - run: npm run test
```

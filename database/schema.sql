-- GetClient Marketplace Database Schema
-- Production-grade schema with RLS, proper indexing, and scalability in mind

-- ============================================================================
-- ENUMS
-- ============================================================================

CREATE TYPE user_role AS ENUM ('client', 'freelancer', 'admin');
CREATE TYPE job_status AS ENUM ('draft', 'published', 'in_review', 'in_progress', 'delivered', 'completed', 'cancelled');
CREATE TYPE proposal_status AS ENUM ('pending', 'accepted', 'rejected', 'withdrawn');
CREATE TYPE notification_type AS ENUM ('proposal_submitted', 'proposal_accepted', 'proposal_rejected', 'new_message', 'job_status_changed', 'proposal_deadline');

-- ============================================================================
-- CORE TABLES
-- ============================================================================

-- Profiles Table: Stores user profile and metadata
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username VARCHAR(255) NOT NULL UNIQUE,
  display_name VARCHAR(255),
  role user_role NOT NULL DEFAULT 'freelancer',
  bio TEXT,
  avatar_url VARCHAR(500),
  phone VARCHAR(20),
  location VARCHAR(255),
  rating DECIMAL(3,2) DEFAULT 5.00,
  total_jobs_completed INTEGER DEFAULT 0,
  total_earnings DECIMAL(12,2) DEFAULT 0,
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Skills Table: Freelancer skills (normalized)
CREATE TABLE skills (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  category VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User to Skills mapping (freelancer skills)
CREATE TABLE user_skills (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  skill_id INTEGER NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  endorsements INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, skill_id)
);

-- Jobs Table: Job postings with lifecycle state machine
CREATE TABLE jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  required_skills TEXT, -- JSON array of required skills
  status job_status NOT NULL DEFAULT 'draft',
  budget_min DECIMAL(10,2) NOT NULL,
  budget_max DECIMAL(10,2) NOT NULL,
  deadline_date TIMESTAMP WITH TIME ZONE NOT NULL,
  category VARCHAR(100),
  has_proposals BOOLEAN DEFAULT FALSE, -- Denormalized for quick lookups
  proposal_count INTEGER DEFAULT 0,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  published_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Proposals Table: Freelancer proposals with lifecycle
CREATE TABLE proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  freelancer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  price DECIMAL(10,2) NOT NULL,
  duration_days INTEGER NOT NULL,
  description TEXT NOT NULL,
  status proposal_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  accepted_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  -- Prevent duplicate proposals
  UNIQUE(job_id, freelancer_id)
);

-- Job Contracts Table: Created when proposal is accepted
CREATE TABLE contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  proposal_id UUID NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES profiles(id),
  freelancer_id UUID NOT NULL REFERENCES profiles(id),
  agreed_price DECIMAL(10,2) NOT NULL,
  start_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deadline_date TIMESTAMP WITH TIME ZONE NOT NULL,
  completion_date TIMESTAMP WITH TIME ZONE,
  status job_status NOT NULL DEFAULT 'in_progress',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Messages Table: Real-time messaging with RLS
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id UUID NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id),
  receiver_id UUID NOT NULL REFERENCES profiles(id),
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  read_at TIMESTAMP WITH TIME ZONE,
  is_read BOOLEAN DEFAULT FALSE
);

-- Notifications Table: In-app notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type notification_type NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  related_job_id UUID REFERENCES jobs(id) ON DELETE SET NULL,
  related_proposal_id UUID REFERENCES proposals(id) ON DELETE SET NULL,
  related_contract_id UUID REFERENCES contracts(id) ON DELETE SET NULL,
  is_read BOOLEAN DEFAULT FALSE,
  action_url VARCHAR(500),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  read_at TIMESTAMP WITH TIME ZONE
);

-- Feedback/Ratings Table: Foundation for reputation system
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id UUID NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES profiles(id),
  reviewed_user_id UUID NOT NULL REFERENCES profiles(id),
  rating DECIMAL(3,2) NOT NULL CHECK (rating >= 1 AND rating <= 5),
  feedback TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(contract_id, reviewer_id)
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- Profile indexes
CREATE INDEX idx_profiles_username ON profiles(username);
CREATE INDEX idx_profiles_role ON profiles(role);

-- Job discovery indexes
CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_jobs_client_id ON jobs(client_id);
CREATE INDEX idx_jobs_category ON jobs(category);
CREATE INDEX idx_jobs_budget ON jobs(budget_min, budget_max);
CREATE INDEX idx_jobs_deadline ON jobs(deadline_date);
CREATE INDEX idx_jobs_created_published ON jobs(created_at DESC, published_at DESC);
CREATE INDEX idx_jobs_status_published ON jobs(status, published_at DESC) WHERE status = 'published';

-- Proposal indexes
CREATE INDEX idx_proposals_job_id ON proposals(job_id);
CREATE INDEX idx_proposals_freelancer_id ON proposals(freelancer_id);
CREATE INDEX idx_proposals_status ON proposals(status);
CREATE INDEX idx_proposals_created ON proposals(created_at DESC);
CREATE INDEX idx_proposals_job_freelancer ON proposals(job_id, freelancer_id);

-- Contract indexes
CREATE INDEX idx_contracts_job_id ON contracts(job_id);
CREATE INDEX idx_contracts_client_id ON contracts(client_id);
CREATE INDEX idx_contracts_freelancer_id ON contracts(freelancer_id);
CREATE INDEX idx_contracts_status ON contracts(status);

-- Message indexes
CREATE INDEX idx_messages_contract_id ON messages(contract_id);
CREATE INDEX idx_messages_sender_id ON messages(sender_id);
CREATE INDEX idx_messages_receiver_id ON messages(receiver_id);
CREATE INDEX idx_messages_created ON messages(created_at DESC);
CREATE INDEX idx_messages_contract_created ON messages(contract_id, created_at DESC);
CREATE INDEX idx_messages_unread ON messages(receiver_id, is_read) WHERE NOT is_read;

-- Notification indexes
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_created ON notifications(created_at DESC);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_type ON notifications(type);

-- Review indexes
CREATE INDEX idx_reviews_reviewed_user ON reviews(reviewed_user_id);
CREATE INDEX idx_reviews_contract_id ON reviews(contract_id);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS for all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Profiles RLS Policies
CREATE POLICY profiles_users_can_read ON profiles FOR SELECT USING (true);
CREATE POLICY profiles_users_can_update_own ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY profiles_users_can_insert_own ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- User Skills RLS Policies
CREATE POLICY user_skills_select ON user_skills FOR SELECT USING (true);
CREATE POLICY user_skills_manage_own ON user_skills FOR ALL USING (auth.uid() = user_id);

-- Jobs RLS Policies: Published jobs visible to all, drafts only to creator
CREATE POLICY jobs_published_visible ON jobs FOR SELECT 
  USING (status = 'published' OR client_id = auth.uid());
  
CREATE POLICY jobs_client_can_insert ON jobs FOR INSERT 
  WITH CHECK (client_id = auth.uid());
  
CREATE POLICY jobs_client_can_update_own ON jobs FOR UPDATE 
  USING (client_id = auth.uid());
  
CREATE POLICY jobs_client_can_delete_draft ON jobs FOR DELETE 
  USING (client_id = auth.uid() AND status = 'draft');

-- Proposals RLS Policies
CREATE POLICY proposals_can_view_own ON proposals FOR SELECT 
  USING (freelancer_id = auth.uid() OR job_id IN (SELECT id FROM jobs WHERE client_id = auth.uid()));

CREATE POLICY proposals_freelancer_can_insert ON proposals FOR INSERT 
  WITH CHECK (freelancer_id = auth.uid());
  
CREATE POLICY proposals_can_update_own_pending ON proposals FOR UPDATE 
  USING (freelancer_id = auth.uid() AND status = 'pending');

-- Contracts RLS Policies
CREATE POLICY contracts_parties_can_view ON contracts FOR SELECT 
  USING (client_id = auth.uid() OR freelancer_id = auth.uid());
  
CREATE POLICY contracts_no_direct_insert ON contracts FOR INSERT 
  WITH CHECK (false); -- Only allow via stored procedures

CREATE POLICY contracts_parties_can_update ON contracts FOR UPDATE 
  USING (client_id = auth.uid() OR freelancer_id = auth.uid());

-- Messages RLS Policies
CREATE POLICY messages_parties_can_view ON messages FOR SELECT 
  USING (sender_id = auth.uid() OR receiver_id = auth.uid());
  
CREATE POLICY messages_can_insert_own ON messages FOR INSERT 
  WITH CHECK (sender_id = auth.uid());
  
CREATE POLICY messages_receiver_can_mark_read ON messages FOR UPDATE 
  USING (receiver_id = auth.uid());

-- Notifications RLS Policies
CREATE POLICY notifications_users_can_view_own ON notifications FOR SELECT 
  USING (user_id = auth.uid());
  
CREATE POLICY notifications_no_direct_insert ON notifications FOR INSERT 
  WITH CHECK (false); -- Only via stored procedures
  
CREATE POLICY notifications_users_can_update_own ON notifications FOR UPDATE 
  USING (user_id = auth.uid());

-- Reviews RLS Policies
CREATE POLICY reviews_can_view ON reviews FOR SELECT USING (true);
CREATE POLICY reviews_can_insert_own ON reviews FOR INSERT 
  WITH CHECK (reviewer_id = auth.uid());

-- ============================================================================
-- AUDIT TRIGGERS
-- ============================================================================

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_jobs_updated_at BEFORE UPDATE ON jobs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_proposals_updated_at BEFORE UPDATE ON proposals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contracts_updated_at BEFORE UPDATE ON contracts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- STORED PROCEDURES FOR BUSINESS LOGIC
-- ============================================================================

-- Publishing a job: Move from draft to published
CREATE OR REPLACE FUNCTION publish_job(p_job_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  v_job_count INTEGER;
BEGIN
  UPDATE jobs 
  SET status = 'published', published_at = NOW()
  WHERE id = p_job_id 
    AND client_id = auth.uid()
    AND status = 'draft';
  
  RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Accept a proposal and create contract
CREATE OR REPLACE FUNCTION accept_proposal(p_proposal_id UUID)
RETURNS UUID AS $$
DECLARE
  v_contract_id UUID;
  v_job_id UUID;
  v_freelancer_id UUID;
  v_client_id UUID;
  v_price DECIMAL;
  v_duration_days INTEGER;
  v_deadline_date TIMESTAMP WITH TIME ZONE;
BEGIN
  -- Get proposal details
  SELECT job_id, freelancer_id, price, duration_days 
  INTO v_job_id, v_freelancer_id, v_price, v_duration_days
  FROM proposals WHERE id = p_proposal_id;
  
  -- Get client
  SELECT client_id, deadline_date INTO v_client_id, v_deadline_date
  FROM jobs WHERE id = v_job_id;
  
  -- Verify client is making the request
  IF v_client_id != auth.uid() THEN
    RAISE EXCEPTION 'Only client can accept proposals';
  END IF;
  
  -- Create contract
  INSERT INTO contracts (
    job_id, proposal_id, client_id, freelancer_id, 
    agreed_price, deadline_date
  ) VALUES (
    v_job_id, p_proposal_id, v_client_id, v_freelancer_id,
    v_price, v_deadline_date + (v_duration_days || ' days')::INTERVAL
  ) RETURNING id INTO v_contract_id;
  
  -- Update proposal status
  UPDATE proposals SET status = 'accepted', accepted_at = NOW()
  WHERE id = p_proposal_id;
  
  -- Update job status and mark has_proposals
  UPDATE jobs 
  SET status = 'in_progress', has_proposals = true
  WHERE id = v_job_id;
  
  -- Create notification for freelancer
  INSERT INTO notifications (
    user_id, type, title, description, related_proposal_id, related_job_id
  ) VALUES (
    v_freelancer_id, 'proposal_accepted'::notification_type,
    'Your proposal was accepted!',
    'Your proposal for a job has been accepted. Start working on it now.',
    p_proposal_id, v_job_id
  );
  
  RETURN v_contract_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Reject a proposal
CREATE OR REPLACE FUNCTION reject_proposal(p_proposal_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  v_job_id UUID;
  v_freelancer_id UUID;
  v_client_id UUID;
BEGIN
  SELECT p.job_id, p.freelancer_id, j.client_id
  INTO v_job_id, v_freelancer_id, v_client_id
  FROM proposals p
  JOIN jobs j ON p.job_id = j.id
  WHERE p.id = p_proposal_id;
  
  IF v_client_id != auth.uid() THEN
    RAISE EXCEPTION 'Only client can reject proposals';
  END IF;
  
  UPDATE proposals SET status = 'rejected'
  WHERE id = p_proposal_id AND status = 'pending';
  
  -- Create notification
  INSERT INTO notifications (
    user_id, type, title, description, related_proposal_id
  ) VALUES (
    v_freelancer_id, 'proposal_rejected'::notification_type,
    'Your proposal was rejected',
    'Unfortunately, the client rejected your proposal. Try applying for other jobs!',
    p_proposal_id
  );
  
  RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Submit a proposal (with duplicate check)
CREATE OR REPLACE FUNCTION submit_proposal(
  p_job_id UUID,
  p_price DECIMAL,
  p_duration_days INTEGER,
  p_description TEXT
)
RETURNS UUID AS $$
DECLARE
  v_proposal_id UUID;
  v_existing_proposal UUID;
BEGIN
  -- Check for existing proposal
  SELECT id INTO v_existing_proposal FROM proposals
  WHERE job_id = p_job_id AND freelancer_id = auth.uid();
  
  IF v_existing_proposal IS NOT NULL THEN
    RAISE EXCEPTION 'You have already submitted a proposal for this job';
  END IF;
  
  -- Insert proposal
  INSERT INTO proposals (
    job_id, freelancer_id, price, duration_days, description
  ) VALUES (
    p_job_id, auth.uid(), p_price, p_duration_days, p_description
  ) RETURNING id INTO v_proposal_id;
  
  -- Update job proposal count
  UPDATE jobs 
  SET proposal_count = proposal_count + 1, has_proposals = true
  WHERE id = p_job_id;
  
  -- Create notification for client
  INSERT INTO notifications (
    user_id, type, title, description, related_proposal_id, related_job_id
  ) VALUES (
    (SELECT client_id FROM jobs WHERE id = p_job_id),
    'proposal_submitted'::notification_type,
    'New proposal received!',
    'A freelancer has submitted a proposal for your job.',
    v_proposal_id, p_job_id
  );
  
  RETURN v_proposal_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Send message (called from backend)
CREATE OR REPLACE FUNCTION send_message(
  p_contract_id UUID,
  p_receiver_id UUID,
  p_content TEXT
)
RETURNS UUID AS $$
DECLARE
  v_message_id UUID;
BEGIN
  INSERT INTO messages (
    contract_id, sender_id, receiver_id, content
  ) VALUES (
    p_contract_id, auth.uid(), p_receiver_id, p_content
  ) RETURNING id INTO v_message_id;
  
  -- Create notification
  INSERT INTO notifications (
    user_id, type, title, description, related_contract_id
  ) VALUES (
    p_receiver_id, 'new_message'::notification_type,
    'New message from contractor',
    'You have a new message in a contract chat.',
    p_contract_id
  );
  
  RETURN v_message_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Complete a job/contract
CREATE OR REPLACE FUNCTION complete_contract(p_contract_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  UPDATE contracts 
  SET status = 'completed', completion_date = NOW()
  WHERE id = p_contract_id AND (client_id = auth.uid() OR freelancer_id = auth.uid());
  
  IF FOUND THEN
    -- Update job status
    UPDATE jobs SET status = 'completed'
    WHERE id = (SELECT job_id FROM contracts WHERE id = p_contract_id);
    
    RETURN true;
  END IF;
  
  RETURN false;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- View: Freelancer Job Feed (with ranking)
CREATE OR REPLACE VIEW freelancer_job_feed AS
SELECT 
  j.id,
  j.title,
  j.description,
  j.budget_min,
  j.budget_max,
  j.deadline_date,
  j.category,
  j.required_skills,
  j.proposal_count,
  j.view_count,
  p.username as client_name,
  p.avatar_url as client_avatar,
  p.rating as client_rating,
  j.published_at,
  j.created_at,
  (SELECT COUNT(*) FROM proposals WHERE job_id = j.id AND freelancer_id = auth.uid()) as freelancer_applied,
  CASE 
    WHEN j.published_at IS NOT NULL THEN false
    ELSE true 
  END as can_edit
FROM jobs j
JOIN profiles p ON j.client_id = p.id
WHERE j.status = 'published'
ORDER BY j.published_at DESC;

-- View: Client Job Management
CREATE OR REPLACE VIEW client_my_jobs AS
SELECT 
  j.id,
  j.title,
  j.status,
  j.budget_min,
  j.budget_max,
  j.deadline_date,
  j.proposal_count,
  j.created_at,
  COUNT(DISTINCT p.id) as active_proposals
FROM jobs j
LEFT JOIN proposals p ON j.id = p.job_id AND p.status = 'pending'
WHERE j.client_id = auth.uid()
GROUP BY j.id
ORDER BY j.created_at DESC;

-- View: Freelancer Active Contracts  
CREATE OR REPLACE VIEW freelancer_contracts AS
SELECT 
  c.id,
  c.job_id,
  j.title as job_title,
  c.client_id,
  p.username as client_name,
  p.avatar_url as client_avatar,
  c.agreed_price,
  c.deadline_date,
  c.status,
  c.start_date,
  c.created_at
FROM contracts c
JOIN jobs j ON c.job_id = j.id
JOIN profiles p ON c.client_id = p.id
WHERE c.freelancer_id = auth.uid()
ORDER BY c.created_at DESC;

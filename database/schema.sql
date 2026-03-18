-- AI Government Scheme Explainer - PostgreSQL Schema
-- Run this in Supabase SQL editor or any PostgreSQL instance

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255),
    hashed_password VARCHAR(255),
    google_id VARCHAR(255) UNIQUE,
    avatar_url TEXT,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin', 'moderator')),
    is_active BOOLEAN DEFAULT true,
    is_verified BOOLEAN DEFAULT false,
    preferred_language VARCHAR(10) DEFAULT 'en',
    state VARCHAR(100),
    age INTEGER,
    occupation VARCHAR(100),
    annual_income INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ,
    last_login TIMESTAMPTZ
);

-- Schemes table
CREATE TABLE IF NOT EXISTS schemes (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    slug VARCHAR(600) UNIQUE NOT NULL,
    original_text TEXT,
    summary TEXT,
    simple_explanation TEXT,
    eligibility_criteria JSONB DEFAULT '[]',
    benefits JSONB DEFAULT '[]',
    how_to_apply TEXT,
    documents_required JSONB DEFAULT '[]',
    category VARCHAR(50) DEFAULT 'Other',
    ministry VARCHAR(300),
    launch_date VARCHAR(50),
    deadline VARCHAR(50),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('processing', 'active', 'inactive', 'draft')),
    is_featured BOOLEAN DEFAULT false,
    file_url TEXT,
    file_type VARCHAR(50),
    view_count INTEGER DEFAULT 0,
    language_translations JSONB DEFAULT '{}',
    tags JSONB DEFAULT '[]',
    uploaded_by VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
    ai_processed BOOLEAN DEFAULT false,
    ai_confidence_score FLOAT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ
);

-- Chat messages table
CREATE TABLE IF NOT EXISTS chat_messages (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
    scheme_id VARCHAR(36) REFERENCES schemes(id) ON DELETE SET NULL,
    session_id VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    language VARCHAR(10) DEFAULT 'en',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Analytics events table
CREATE TABLE IF NOT EXISTS analytics_events (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
    event_type VARCHAR(100) NOT NULL,
    event_data JSONB DEFAULT '{}',
    scheme_id VARCHAR(36),
    ip_address VARCHAR(50),
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_schemes_category ON schemes(category);
CREATE INDEX IF NOT EXISTS idx_schemes_status ON schemes(status);
CREATE INDEX IF NOT EXISTS idx_schemes_featured ON schemes(is_featured);
CREATE INDEX IF NOT EXISTS idx_schemes_slug ON schemes(slug);
CREATE INDEX IF NOT EXISTS idx_chat_session ON chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_event_type ON analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_created ON analytics_events(created_at);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Full text search index for schemes
CREATE INDEX IF NOT EXISTS idx_schemes_fts ON schemes USING GIN (
    to_tsvector('english', title || ' ' || COALESCE(summary, '') || ' ' || COALESCE(ministry, ''))
);

-- Seed admin user (password: Admin@123456)
-- Change password hash for production!
INSERT INTO users (id, email, full_name, hashed_password, role, is_active, is_verified)
VALUES (
    gen_random_uuid()::text,
    'admin@govscheme.ai',
    'Admin User',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBpj4MLHM3/u.e',  -- Admin@123456
    'admin',
    true,
    true
) ON CONFLICT (email) DO NOTHING;

-- Create tables for Knowledge & Q/A Service

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Questions table
CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    topics JSONB NOT NULL DEFAULT '[]',
    status VARCHAR(20) NOT NULL DEFAULT 'published',
    author_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create index on author_id for faster queries
CREATE INDEX idx_questions_author_id ON questions(author_id);

-- Create index on topics for faster queries
CREATE INDEX idx_questions_topics ON questions USING GIN(topics);

-- Create full-text search index
CREATE INDEX idx_questions_search ON questions USING GIN(to_tsvector('english', title || ' ' || body));

-- Answers table
CREATE TABLE answers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    author_id UUID NOT NULL,
    body TEXT NOT NULL,
    score INTEGER NOT NULL DEFAULT 0,
    is_accepted BOOLEAN NOT NULL DEFAULT false,
    version INTEGER NOT NULL DEFAULT 1,
    parent_answer_id UUID REFERENCES answers(id) ON DELETE SET NULL,
    content_format VARCHAR(50) NOT NULL DEFAULT 'standard', -- For different content types like 'standard', 'story', 'interactive', etc.
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create index on question_id for faster queries
CREATE INDEX idx_answers_question_id ON answers(question_id);

-- Create index on author_id for faster queries
CREATE INDEX idx_answers_author_id ON answers(author_id);

-- Create index on score for faster queries
CREATE INDEX idx_answers_score ON answers(score);

-- Create index on version for faster queries
CREATE INDEX idx_answers_version ON answers(version);

-- Create index on parent_answer_id for faster queries
CREATE INDEX idx_answers_parent_answer_id ON answers(parent_answer_id);

-- Create index on content_format for faster queries
CREATE INDEX idx_answers_content_format ON answers(content_format);

-- Answer votes table
CREATE TABLE answer_votes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    answer_id UUID NOT NULL REFERENCES answers(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    vote_value INTEGER NOT NULL CHECK (vote_value IN (-1, 1)),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE(answer_id, user_id)
);

-- Create index on answer_id for faster queries
CREATE INDEX idx_answer_votes_answer_id ON answer_votes(answer_id);

-- Create index on user_id for faster queries
CREATE INDEX idx_answer_votes_user_id ON answer_votes(user_id);

-- Topics table
CREATE TABLE topics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT NOT NULL,
    followers_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create index on name for faster queries
CREATE INDEX idx_topics_name ON topics(name);

-- Create index on followers_count for faster queries
CREATE INDEX idx_topics_followers_count ON topics(followers_count);

-- Reputation table
CREATE TABLE reputations (
    user_id UUID PRIMARY KEY,
    score INTEGER NOT NULL DEFAULT 0,
    metrics JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create index on score for faster queries
CREATE INDEX idx_reputations_score ON reputations(score);

-- Create index on metrics for faster queries
CREATE INDEX idx_reputations_metrics ON reputations USING GIN(metrics);

-- Content formats table for weekly updates
CREATE TABLE content_formats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    format_schema JSONB NOT NULL, -- Defines the structure of the content format
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    activated_at TIMESTAMP WITH TIME ZONE,
    deactivated_at TIMESTAMP WITH TIME ZONE
);

-- Create index on name for faster queries
CREATE INDEX idx_content_formats_name ON content_formats(name);

-- Create index on is_active for faster queries
CREATE INDEX idx_content_formats_active ON content_formats(is_active);

-- Create index on created_at for faster queries
CREATE INDEX idx_content_formats_created_at ON content_formats(created_at);
-- Add started_at column to sessions table
ALTER TABLE sessions 
ADD COLUMN IF NOT EXISTS started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Update the index
DROP INDEX IF EXISTS idx_sessions_started_at;
CREATE INDEX idx_sessions_started_at ON sessions(started_at);

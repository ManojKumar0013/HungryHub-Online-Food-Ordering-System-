ALTER TABLE app_user
  ADD COLUMN IF NOT EXISTS session_version integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS backup_code_hash text,
  ADD COLUMN IF NOT EXISTS reset_code_hash text,
  ADD COLUMN IF NOT EXISTS reset_code_expires_at timestamptz;

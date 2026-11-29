ALTER TABLE admin_user ADD COLUMN IF NOT EXISTS team VARCHAR(60);

CREATE TABLE IF NOT EXISTS portal_invitation (
  code_hash TEXT PRIMARY KEY,
  email VARCHAR(100) NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('staff', 'driver', 'admin')),
  restaurant_id INT REFERENCES restaurant(restaurant_id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT now() + INTERVAL '48 hours',
  CHECK ((role = 'staff') = (restaurant_id IS NOT NULL))
);

-- Kasara Research Users Migration
-- Migration 0003: Public User Accounts & Research Profile

CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    category TEXT NOT NULL, -- 'pribadi', 'umkm', 'perusahaan', 'yayasan', 'lainnya'
    business_field TEXT,
    city TEXT,
    business_scale TEXT,
    whatsapp TEXT,
    research_consent INTEGER NOT NULL DEFAULT 1,
    consent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_category ON users(category);

ALTER TABLE download_logs ADD COLUMN user_id TEXT;
CREATE INDEX IF NOT EXISTS idx_download_logs_user ON download_logs(user_id);

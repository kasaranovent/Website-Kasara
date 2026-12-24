-- Kasara App Downloaders Migration
-- Migration 0007: Pre-Download User Info (Nama, WA, Kota, Email)

CREATE TABLE IF NOT EXISTS app_downloaders (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    whatsapp TEXT NOT NULL,
    city TEXT NOT NULL,
    email TEXT NOT NULL,
    app_slug TEXT NOT NULL,
    app_name TEXT NOT NULL,
    version_number TEXT,
    downloaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_app_downloaders_date ON app_downloaders(downloaded_at);
CREATE INDEX IF NOT EXISTS idx_app_downloaders_app ON app_downloaders(app_slug);

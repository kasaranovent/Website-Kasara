-- Kasara Pre-Download Respondent Leads Migration
-- Migration 0006: Download Leads & WhatsApp Follow-Up Tracking

CREATE TABLE IF NOT EXISTS download_leads (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    whatsapp TEXT NOT NULL,
    category TEXT NOT NULL,
    business_field TEXT,
    city TEXT,
    app_slug TEXT NOT NULL,
    app_name TEXT NOT NULL,
    version_number TEXT,
    followup_status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'sent', 'completed'
    downloaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    followup_sent_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_download_leads_status ON download_leads(followup_status);
CREATE INDEX IF NOT EXISTS idx_download_leads_date ON download_leads(downloaded_at);

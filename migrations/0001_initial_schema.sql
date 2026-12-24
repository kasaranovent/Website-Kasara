-- Mashall Plan D1 Database Schema Migration
-- Migration 0001: Initial Schema

CREATE TABLE IF NOT EXISTS admins (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'superadmin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS application_categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS application_platforms (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS applications (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    short_description TEXT NOT NULL,
    full_description TEXT NOT NULL,
    icon_url TEXT,
    category_id TEXT NOT NULL,
    business_type TEXT, -- 'dagang', 'manufaktur', 'jasa', or NULL
    business_classification TEXT, -- 'dagang_murni', 'semi_manufaktur', or NULL
    organization_type TEXT, -- 'sosial', 'kemasyarakatan', 'pendidikan', 'lainnya', or NULL
    platform_id TEXT NOT NULL,
    is_offline INTEGER DEFAULT 1,
    is_online INTEGER DEFAULT 0,
    system_requirements TEXT,
    status TEXT NOT NULL DEFAULT 'draft', -- 'draft', 'published'
    featured INTEGER DEFAULT 0,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES application_categories(id) ON DELETE RESTRICT,
    FOREIGN KEY (platform_id) REFERENCES application_platforms(id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_applications_slug ON applications(slug);
CREATE INDEX IF NOT EXISTS idx_applications_category ON applications(category_id);
CREATE INDEX IF NOT EXISTS idx_applications_platform ON applications(platform_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);

CREATE TABLE IF NOT EXISTS application_versions (
    id TEXT PRIMARY KEY,
    application_id TEXT NOT NULL,
    version_number TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_key TEXT NOT NULL, -- Key inside Cloudflare R2 bucket
    file_size INTEGER NOT NULL, -- in bytes
    sha256_hash TEXT NOT NULL,
    download_url TEXT, -- Direct access or API download proxy
    release_notes TEXT,
    is_latest INTEGER DEFAULT 1,
    is_active INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_versions_application_id ON application_versions(application_id);
CREATE INDEX IF NOT EXISTS idx_versions_is_latest ON application_versions(is_latest);

CREATE TABLE IF NOT EXISTS download_logs (
    id TEXT PRIMARY KEY,
    application_id TEXT NOT NULL,
    version_id TEXT NOT NULL,
    ip_hash TEXT,
    user_agent TEXT,
    downloaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
    FOREIGN KEY (version_id) REFERENCES application_versions(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_download_logs_app ON download_logs(application_id);

CREATE TABLE IF NOT EXISTS contact_messages (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'unread', -- 'unread', 'read', 'replied'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON contact_messages(status);

CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    description TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_audit_logs (
    id TEXT PRIMARY KEY,
    admin_id TEXT,
    action TEXT NOT NULL,
    target_type TEXT,
    target_id TEXT,
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


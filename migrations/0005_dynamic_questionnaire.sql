-- Kasara Dynamic Research Questionnaire Migration
-- Migration 0005: Admin-Configurable Variables, Questions & Public Submissions

CREATE TABLE IF NOT EXISTS questionnaire_variables (
    id TEXT PRIMARY KEY,
    code TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS questionnaire_questions (
    id TEXT PRIMARY KEY,
    variable_id TEXT NOT NULL,
    code TEXT NOT NULL,
    question_text TEXT NOT NULL,
    question_type TEXT NOT NULL DEFAULT 'likert', -- 'likert', 'radio', 'checkbox', 'text'
    options_json TEXT, -- JSON array of string options for 'radio' or 'checkbox'
    is_required INTEGER DEFAULT 1,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (variable_id) REFERENCES questionnaire_variables(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_q_questions_var ON questionnaire_questions(variable_id);

CREATE TABLE IF NOT EXISTS dynamic_questionnaire_submissions (
    id TEXT PRIMARY KEY,
    respondent_name TEXT,
    respondent_category TEXT,
    respondent_business TEXT,
    respondent_city TEXT,
    respondent_contact TEXT,
    app_slug TEXT,
    app_name TEXT,
    answers_json TEXT NOT NULL, -- JSON object { [question_id]: string | number | string[] }
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_dyn_sub_created ON dynamic_questionnaire_submissions(created_at);

-- Starter Research Variables
INSERT OR IGNORE INTO questionnaire_variables (id, code, name, description, sort_order) VALUES
('var_x1', 'X1', 'Kemudahan Penggunaan', 'Mengukur seberapa mudah aplikasi dipahami dan digunakan oleh pengguna.', 1),
('var_x2', 'X2', 'Kemanfaatan & Offline-First', 'Mengukur kesesuaian fitur serta manfaat operasi tanpa internet.', 2),
('var_y', 'Y', 'Niat Penggunaan Berkelanjutan', 'Mengukur keinginan pengguna untuk memakai aplikasi secara rutin dan merekomendasikannya.', 3);

-- Starter Research Questions
INSERT OR IGNORE INTO questionnaire_questions (id, variable_id, code, question_text, question_type, options_json, is_required, sort_order) VALUES
('q_x1_1', 'var_x1', 'X1.1', 'Alur pencarian dan penggunaan aplikasi di Kasara mudah dipahami tanpa pelatihan khusus.', 'likert', NULL, 1, 1),
('q_x1_2', 'var_x1', 'X1.2', 'Tampilan antarmuka aplikasi jelas dan nyaman digunakan sehari-hari.', 'likert', NULL, 1, 2),
('q_x2_1', 'var_x2', 'X2.1', 'Fitur aplikasi yang tersedia sesuai dengan kebutuhan pencatatan keuangan saya.', 'likert', NULL, 1, 1),
('q_x2_2', 'var_x2', 'X2.2', 'Kemampuan berjalan secara offline tanpa internet sangat membantu operasional saya.', 'likert', NULL, 1, 2),
('q_y_1', 'var_y', 'Y1', 'Saya berniat menggunakan aplikasi ini secara rutin untuk pencatatan keuangan.', 'likert', NULL, 1, 1),
('q_y_2', 'var_y', 'Y2', 'Saran atau fitur tambahan apa yang paling Anda harapkan?', 'text', NULL, 0, 2);

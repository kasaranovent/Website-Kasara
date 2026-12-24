-- Kasara Research Questionnaire Migration
-- Migration 0004: Questionnaire Responses

CREATE TABLE IF NOT EXISTS questionnaire_responses (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    app_slug TEXT,
    app_name TEXT,
    current_recording_method TEXT NOT NULL,
    recording_frequency TEXT NOT NULL,
    main_challenges TEXT NOT NULL, -- JSON array of selected challenges
    q1_ease_of_use INTEGER NOT NULL, -- Likert 1-5
    q2_relevance INTEGER NOT NULL, -- Likert 1-5
    q3_offline_value INTEGER NOT NULL, -- Likert 1-5
    q4_trust_security INTEGER NOT NULL, -- Likert 1-5
    q5_adoption_intent INTEGER NOT NULL, -- Likert 1-5
    desired_features TEXT,
    feedback_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_questionnaire_user ON questionnaire_responses(user_id);
CREATE INDEX IF NOT EXISTS idx_questionnaire_created ON questionnaire_responses(created_at);

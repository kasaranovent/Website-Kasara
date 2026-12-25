-- Kasara Migration 0008: Accounting Method & Special Need Classification
ALTER TABLE applications ADD COLUMN accounting_method TEXT DEFAULT 'cash_basis';
ALTER TABLE applications ADD COLUMN special_need TEXT;

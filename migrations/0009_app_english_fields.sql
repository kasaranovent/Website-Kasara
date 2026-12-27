-- Kasara Migration 0009: Optional English App Name & Descriptions
ALTER TABLE applications ADD COLUMN name_en TEXT;
ALTER TABLE applications ADD COLUMN short_description_en TEXT;
ALTER TABLE applications ADD COLUMN full_description_en TEXT;

-- Add unique constraint for upsert to work
-- Run this in Supabase SQL Editor

-- First check if constraint exists
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'work_order_translations_work_order_id_language_key'
    ) THEN
        ALTER TABLE work_order_translations 
        ADD CONSTRAINT work_order_translations_work_order_id_language_key 
        UNIQUE (work_order_id, language);
    END IF;
END $$;

-- Or simpler version (will error if already exists):
-- ALTER TABLE work_order_translations ADD UNIQUE (work_order_id, language);

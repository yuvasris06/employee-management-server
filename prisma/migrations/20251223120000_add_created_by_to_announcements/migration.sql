-- ==========================================
-- MIGRATION: Add created_by column to announcements table if missing
-- ==========================================
-- This migration safely adds the created_by column if it doesn't exist
-- It also ensures the foreign key constraint is properly set up

-- Check and add created_by column to announcements table if it doesn't exist
DO $$
BEGIN
    -- Check if column exists, if not add it
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'announcements' 
        AND column_name = 'created_by'
    ) THEN
        ALTER TABLE "announcements" 
        ADD COLUMN "created_by" uuid;
        
        RAISE NOTICE 'Added created_by column to announcements table';
    ELSE
        RAISE NOTICE 'created_by column already exists in announcements table';
    END IF;
END $$;

-- Check and add foreign key constraint for created_by if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.table_constraints tc
        JOIN information_schema.key_column_usage kcu 
          ON tc.constraint_name = kcu.constraint_name
          AND tc.table_schema = kcu.table_schema
        WHERE tc.constraint_schema = 'public' 
        AND tc.table_name = 'announcements'
        AND kcu.column_name = 'created_by'
        AND tc.constraint_type = 'FOREIGN KEY'
    ) THEN
        ALTER TABLE "announcements" 
        ADD CONSTRAINT "announcements_created_by_fkey" 
        FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id");
        
        RAISE NOTICE 'Added foreign key constraint for created_by in announcements table';
    ELSE
        RAISE NOTICE 'Foreign key constraint for created_by already exists in announcements table';
    END IF;
END $$;

-- ==========================================
-- Note: If you need to add created_by to announcement_attachments table as well,
-- uncomment the following section:
-- ==========================================

-- DO $$
-- BEGIN
--     IF NOT EXISTS (
--         SELECT 1 
--         FROM information_schema.columns 
--         WHERE table_schema = 'public' 
--         AND table_name = 'announcement_attachments' 
--         AND column_name = 'created_by'
--     ) THEN
--         ALTER TABLE "announcement_attachments" 
--         ADD COLUMN "created_by" uuid;
--         
--         RAISE NOTICE 'Added created_by column to announcement_attachments table';
--     ELSE
--         RAISE NOTICE 'created_by column already exists in announcement_attachments table';
--     END IF;
-- END $$;

-- DO $$
-- BEGIN
--     IF NOT EXISTS (
--         SELECT 1 
--         FROM information_schema.table_constraints 
--         WHERE constraint_schema = 'public' 
--         AND table_name = 'announcement_attachments' 
--         AND constraint_name LIKE '%created_by%fkey%'
--     ) THEN
--         ALTER TABLE "announcement_attachments" 
--         ADD CONSTRAINT "announcement_attachments_created_by_fkey" 
--         FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id");
--         
--         RAISE NOTICE 'Added foreign key constraint for created_by in announcement_attachments table';
--     ELSE
--         RAISE NOTICE 'Foreign key constraint for created_by already exists in announcement_attachments table';
--     END IF;
-- END $$;


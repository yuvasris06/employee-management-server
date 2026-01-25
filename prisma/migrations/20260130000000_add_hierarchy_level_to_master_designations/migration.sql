-- ==========================================
-- MIGRATION: Add hierarchy_level to master_designations table
-- ==========================================
-- This migration enables dynamic organization hierarchy by adding
-- hierarchy levels (0-7: Executive to Entry Level) to designations.
-- 
-- Hierarchy Levels:
-- 0 = Executive (CEO, CTO, CFO, CMO, CHRO, CPO)
-- 1 = Vice Presidents (VP Engineering, VP Sales, etc.)
-- 2 = Directors (Director of Marketing, Director of Engineering, etc.)
-- 3 = Senior Managers (Senior Operations Manager, etc.)
-- 4 = Managers (Operations Manager, Engineering Manager, etc.)
-- 5 = Team Leads / Supervisors (Team Lead, Technical Lead, etc.)
-- 6 = Individual Contributors (Senior/Junior Engineers, Analysts, etc.)
-- 7 = Entry Level (Intern, Trainee, Entry-Level Associate, etc.)
-- ==========================================

-- Add hierarchy_level column to master_designations
ALTER TABLE "master_designations" 
ADD COLUMN "hierarchy_level" INTEGER;

-- Add comment to explain the field (PostgreSQL specific)
COMMENT ON COLUMN "master_designations"."hierarchy_level" IS 
'Organization hierarchy level: 0=Executive, 1=VP, 2=Director, 3=Senior Manager, 4=Manager, 5=Team Lead, 6=Individual Contributor, 7=Entry Level';

-- ==========================================
-- UPDATE EXISTING DESIGNATIONS WITH APPROPRIATE LEVELS
-- ==========================================

-- Level 0: Executive (CEO, CTO, CFO, etc.)
UPDATE "master_designations" 
SET "hierarchy_level" = 0 
WHERE UPPER(name) LIKE '%CEO%' 
   OR UPPER(name) LIKE '%CHIEF%'
   OR UPPER(name) LIKE '%CTO%'
   OR UPPER(name) LIKE '%CFO%'
   OR UPPER(name) LIKE '%CMO%'
   OR UPPER(name) LIKE '%CHRO%'
   OR UPPER(name) LIKE '%CPO%'
   OR UPPER(name) LIKE '%FOUNDER%';

-- Level 1: Vice Presidents
UPDATE "master_designations" 
SET "hierarchy_level" = 1 
WHERE ("hierarchy_level" IS NULL)
  AND (UPPER(name) LIKE '%VP%' 
   OR UPPER(name) LIKE '%VICE PRESIDENT%');

-- Level 2: Directors
UPDATE "master_designations" 
SET "hierarchy_level" = 2 
WHERE ("hierarchy_level" IS NULL)
  AND UPPER(name) LIKE '%DIRECTOR%';

-- Level 3: Senior Managers
UPDATE "master_designations" 
SET "hierarchy_level" = 3 
WHERE ("hierarchy_level" IS NULL)
  AND (UPPER(name) LIKE '%SENIOR MANAGER%'
   OR UPPER(name) LIKE '%SR MANAGER%');

-- Level 4: Managers (excluding Senior Managers which are already set)
UPDATE "master_designations" 
SET "hierarchy_level" = 4 
WHERE ("hierarchy_level" IS NULL)
  AND UPPER(name) LIKE '%MANAGER%';

-- Level 5: Team Leads / Supervisors
UPDATE "master_designations" 
SET "hierarchy_level" = 5 
WHERE ("hierarchy_level" IS NULL)
  AND (UPPER(name) LIKE '%TEAM LEAD%'
   OR UPPER(name) LIKE '%TEAM LEADER%'
   OR UPPER(name) LIKE '%SUPERVISOR%'
   OR UPPER(name) LIKE '%TECHNICAL LEAD%');

-- Level 6: Individual Contributors (Senior/Junior roles, Engineers, Analysts)
-- Note: This includes "Senior" and "Junior" but they will be distinguished
-- by their hierarchy_level in the org chart rendering
UPDATE "master_designations" 
SET "hierarchy_level" = 6 
WHERE ("hierarchy_level" IS NULL)
  AND (UPPER(name) LIKE '%SENIOR%'
   OR UPPER(name) LIKE '%JUNIOR%'
   OR UPPER(name) LIKE '%ENGINEER%'
   OR UPPER(name) LIKE '%ANALYST%'
   OR UPPER(name) LIKE '%ASSOCIATE%'
   OR UPPER(name) LIKE '%SPECIALIST%'
   OR UPPER(name) LIKE '%DEVELOPER%'
   OR UPPER(name) LIKE '%DESIGNER%');

-- Level 7: Entry Level
UPDATE "master_designations" 
SET "hierarchy_level" = 7 
WHERE ("hierarchy_level" IS NULL)
  AND (UPPER(name) LIKE '%INTERN%'
   OR UPPER(name) LIKE '%TRAINEE%'
   OR UPPER(name) LIKE '%ENTRY%'
   OR UPPER(name) LIKE '%APPRENTICE%');

-- Set default for any remaining nulls (Individual Contributor)
UPDATE "master_designations" 
SET "hierarchy_level" = 6 
WHERE "hierarchy_level" IS NULL;

-- ==========================================
-- VERIFICATION QUERIES (Optional - for manual verification)
-- ==========================================
-- Check distribution of hierarchy levels:
-- SELECT hierarchy_level, COUNT(*) as count 
-- FROM master_designations 
-- GROUP BY hierarchy_level 
-- ORDER BY hierarchy_level;

-- Check if any designations are still null (should return 0 rows):
-- SELECT * FROM master_designations WHERE hierarchy_level IS NULL;

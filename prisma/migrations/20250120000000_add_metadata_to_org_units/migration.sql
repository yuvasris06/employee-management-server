-- ==========================================
-- MIGRATION: Add metadata fields to org_units table for database-driven org structure
-- ==========================================

-- Add new columns to org_units table
ALTER TABLE "org_units" 
ADD COLUMN IF NOT EXISTS "unit_type" VARCHAR(50) DEFAULT 'DEPARTMENT',
ADD COLUMN IF NOT EXISTS "display_as_person_card" BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS "hierarchy_level" INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS "metadata" JSONB DEFAULT '{}';

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS "idx_org_units_unit_type" ON "org_units"("unit_type");
CREATE INDEX IF NOT EXISTS "idx_org_units_hierarchy_level" ON "org_units"("hierarchy_level");
CREATE INDEX IF NOT EXISTS "idx_org_units_display_as_person_card" ON "org_units"("display_as_person_card");

-- Add comments for documentation
COMMENT ON COLUMN "org_units"."unit_type" IS 'Type of org unit: ROLE, DEPARTMENT, TEAM, DIVISION, etc.';
COMMENT ON COLUMN "org_units"."display_as_person_card" IS 'Whether to display as person card (white) or department box (blue)';
COMMENT ON COLUMN "org_units"."hierarchy_level" IS 'Hierarchy level for ordering: 0=CEO, 1=COO, 2=Team Head, etc.';
COMMENT ON COLUMN "org_units"."metadata" IS 'Flexible JSONB field for custom rules and configuration';

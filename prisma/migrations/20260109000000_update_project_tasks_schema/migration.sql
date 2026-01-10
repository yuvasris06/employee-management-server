-- ==========================================
-- MIGRATION: Update project_tasks table schema
-- Changes: status -> status_id, priority -> priority_id, assignee_ids -> assigned_to
-- ==========================================

-- Step 1: Add new columns
ALTER TABLE "project_tasks"
  ADD COLUMN IF NOT EXISTS "status_id" integer,
  ADD COLUMN IF NOT EXISTS "priority_id" integer,
  ADD COLUMN IF NOT EXISTS "assigned_to" uuid;

-- Step 2: Migrate existing data (if any)
-- Map status strings to status_id from master_task_statuses
-- Handle common status name variations
UPDATE "project_tasks" 
SET "status_id" = (
  SELECT id FROM "master_task_statuses" 
  WHERE LOWER(name) = LOWER("project_tasks"."status")
     OR LOWER(name) = LOWER(REPLACE("project_tasks"."status", '-', ' '))
     OR LOWER(name) = LOWER(REPLACE("project_tasks"."status", '-', ''))
  LIMIT 1
)
WHERE "status_id" IS NULL AND "status" IS NOT NULL;

-- If status_id is still NULL, set to default (1 = "Yet-to-start" or first available)
UPDATE "project_tasks"
SET "status_id" = (SELECT id FROM "master_task_statuses" ORDER BY id LIMIT 1)
WHERE "status_id" IS NULL;

-- Map priority strings to priority_id from master_project_priorities
UPDATE "project_tasks" 
SET "priority_id" = (
  SELECT id FROM "master_project_priorities" 
  WHERE LOWER(name) = LOWER("project_tasks"."priority")
  LIMIT 1
)
WHERE "priority_id" IS NULL AND "priority" IS NOT NULL;

-- If priority_id is still NULL, set to default (1 = "High" or first available)
UPDATE "project_tasks"
SET "priority_id" = (SELECT id FROM "master_project_priorities" ORDER BY id LIMIT 1)
WHERE "priority_id" IS NULL;

-- Migrate assignee_ids (jsonb array) to assigned_to (uuid)
-- Take the first assignee from the array if it exists
UPDATE "project_tasks"
SET "assigned_to" = (
  SELECT value::uuid 
  FROM jsonb_array_elements_text("assignee_ids") AS value 
  LIMIT 1
)
WHERE "assigned_to" IS NULL 
  AND "assignee_ids" IS NOT NULL 
  AND jsonb_array_length("assignee_ids") > 0;

-- Step 3: Add foreign key constraints
ALTER TABLE "project_tasks"
  ADD CONSTRAINT "project_tasks_status_id_fkey" 
    FOREIGN KEY ("status_id") REFERENCES "master_task_statuses" ("id"),
  ADD CONSTRAINT "project_tasks_priority_id_fkey" 
    FOREIGN KEY ("priority_id") REFERENCES "master_project_priorities" ("id"),
  ADD CONSTRAINT "project_tasks_assigned_to_fkey" 
    FOREIGN KEY ("assigned_to") REFERENCES "employee_informations" ("id");

-- Step 4: Make status_id and priority_id NOT NULL (after data migration)
ALTER TABLE "project_tasks"
  ALTER COLUMN "status_id" SET NOT NULL,
  ALTER COLUMN "priority_id" SET NOT NULL;

-- Step 5: Drop old columns and indexes
DROP INDEX IF EXISTS "idx_project_tasks_status";
DROP INDEX IF EXISTS "idx_project_tasks_priority";
DROP INDEX IF EXISTS "idx_project_tasks_assignee_ids";

ALTER TABLE "project_tasks"
  DROP COLUMN IF EXISTS "status",
  DROP COLUMN IF EXISTS "priority",
  DROP COLUMN IF EXISTS "assignee_ids";

-- Step 6: Create new indexes
CREATE INDEX "idx_project_tasks_status_id" ON "project_tasks" ("status_id");
CREATE INDEX "idx_project_tasks_priority_id" ON "project_tasks" ("priority_id");
CREATE INDEX "idx_project_tasks_assigned_to" ON "project_tasks" ("assigned_to");


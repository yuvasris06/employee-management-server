-- ==========================================
-- MIGRATION: Create Project Master Tables and Restructure Project Tables
-- ==========================================

-- 1️⃣ Create Master Tables

-- Master Project Statuses
CREATE TABLE "master_project_statuses" (
  "id" int PRIMARY KEY NOT NULL,
  "name" varchar(255) NOT NULL,
  "description" varchar(255),
  "is_active" bool DEFAULT true,
  "created_at" timestamp,
  "updated_at" timestamp
);

-- Master Project Priorities
CREATE TABLE "master_project_priorities" (
  "id" int PRIMARY KEY NOT NULL,
  "name" varchar(255) NOT NULL,
  "description" varchar(255),
  "is_active" bool DEFAULT true,
  "created_at" timestamp,
  "updated_at" timestamp
);

-- Master Task Statuses
CREATE TABLE "master_task_statuses" (
  "id" int PRIMARY KEY NOT NULL,
  "name" varchar(255) NOT NULL,
  "description" varchar(255),
  "is_active" bool DEFAULT true,
  "created_at" timestamp,
  "updated_at" timestamp
);

-- Master Currencies
CREATE TABLE "master_currencies" (
  "id" int PRIMARY KEY NOT NULL,
  "name" varchar(100) NOT NULL,
  "description" varchar(255),
  "is_active" bool DEFAULT true,
  "created_at" timestamp,
  "updated_at" timestamp
);

-- 2️⃣ Create Junction Tables

-- Project Team Members
CREATE TABLE "project_team_members" (
  "id" uuid PRIMARY KEY NOT NULL,
  "project_id" uuid NOT NULL,
  "employee_id" uuid NOT NULL,
  "is_active" bool DEFAULT true,
  "is_deleted" bool DEFAULT false,
  "created_by" uuid,
  "created_at" timestamp,
  "updated_by" uuid,
  "updated_at" timestamp,
  "deleted_by" uuid,
  "deleted_at" timestamp
);

-- Project Team Heads
CREATE TABLE "project_team_heads" (
  "id" uuid PRIMARY KEY NOT NULL,
  "project_id" uuid NOT NULL,
  "employee_id" uuid NOT NULL,
  "is_active" bool DEFAULT true,
  "is_deleted" bool DEFAULT false,
  "created_by" uuid,
  "created_at" timestamp,
  "updated_by" uuid,
  "updated_at" timestamp,
  "deleted_by" uuid,
  "deleted_at" timestamp
);

-- Project Managers
CREATE TABLE "project_managers" (
  "id" uuid PRIMARY KEY NOT NULL,
  "project_id" uuid NOT NULL,
  "employee_id" uuid NOT NULL,
  "is_active" bool DEFAULT true,
  "is_deleted" bool DEFAULT false,
  "created_by" uuid,
  "created_at" timestamp,
  "updated_by" uuid,
  "updated_at" timestamp,
  "deleted_by" uuid,
  "deleted_at" timestamp
);

-- 3️⃣ Add Foreign Key Relationships for Junction Tables

-- Project Team Members Foreign Keys
ALTER TABLE "project_team_members" 
  ADD FOREIGN KEY ("project_id") REFERENCES "projects" ("id") ON DELETE CASCADE,
  ADD FOREIGN KEY ("employee_id") REFERENCES "employee_informations" ("id") ON DELETE CASCADE,
  ADD FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("updated_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("deleted_by") REFERENCES "auth"."users" ("id");

-- Project Team Heads Foreign Keys
ALTER TABLE "project_team_heads" 
  ADD FOREIGN KEY ("project_id") REFERENCES "projects" ("id") ON DELETE CASCADE,
  ADD FOREIGN KEY ("employee_id") REFERENCES "employee_informations" ("id") ON DELETE CASCADE,
  ADD FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("updated_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("deleted_by") REFERENCES "auth"."users" ("id");

-- Project Managers Foreign Keys
ALTER TABLE "project_managers" 
  ADD FOREIGN KEY ("project_id") REFERENCES "projects" ("id") ON DELETE CASCADE,
  ADD FOREIGN KEY ("employee_id") REFERENCES "employee_informations" ("id") ON DELETE CASCADE,
  ADD FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("updated_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("deleted_by") REFERENCES "auth"."users" ("id");

-- 4️⃣ Insert Initial Master Data
-- Note: You should populate these master tables with your actual data before running this migration
-- or update the IDs in the data migration section below

-- Insert default project statuses (adjust IDs and names as needed)
INSERT INTO "master_project_statuses" ("id", "name", "description", "is_active", "created_at", "updated_at")
VALUES 
  (1, 'Yet to Start', 'Project has not started yet', true, NOW(), NOW()),
  (2, 'On Going', 'Project is currently in progress', true, NOW(), NOW()),
  (3, 'On Hold', 'Project is temporarily paused', true, NOW(), NOW()),
  (4, 'Completed', 'Project has been completed', true, NOW(), NOW())
ON CONFLICT DO NOTHING;

-- Insert default project priorities (adjust IDs and names as needed)
INSERT INTO "master_project_priorities" ("id", "name", "description", "is_active", "created_at", "updated_at")
VALUES 
  (1, 'Low', 'Low priority project', true, NOW(), NOW()),
  (2, 'Medium', 'Medium priority project', true, NOW(), NOW()),
  (3, 'High', 'High priority project', true, NOW(), NOW())
ON CONFLICT DO NOTHING;

-- Insert default task statuses (adjust IDs and names as needed)
INSERT INTO "master_task_statuses" ("id", "name", "description", "is_active", "created_at", "updated_at")
VALUES 
  (1, 'Yet to Start', 'Task has not started yet', true, NOW(), NOW()),
  (2, 'On Going', 'Task is currently in progress', true, NOW(), NOW()),
  (3, 'On Hold', 'Task is temporarily paused', true, NOW(), NOW()),
  (4, 'Completed', 'Task has been completed', true, NOW(), NOW())
ON CONFLICT DO NOTHING;

-- Insert default currencies (adjust IDs and names as needed)
INSERT INTO "master_currencies" ("id", "name", "description", "is_active", "created_at", "updated_at")
VALUES 
  (1, 'USD', 'US Dollar', true, NOW(), NOW()),
  (2, 'EUR', 'Euro', true, NOW(), NOW()),
  (3, 'INR', 'Indian Rupee', true, NOW(), NOW())
ON CONFLICT DO NOTHING;

-- 5️⃣ Update Projects Table (only if table exists)

DO $$
BEGIN
  -- Check if projects table exists before altering it
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'projects') THEN
    -- Add new columns to projects table (nullable first for data migration)
    ALTER TABLE "projects"
      ADD COLUMN IF NOT EXISTS "status_id" int,
      ADD COLUMN IF NOT EXISTS "priority_id" int,
      ADD COLUMN IF NOT EXISTS "price_type_id" int;

    -- Migrate data from old columns to new columns (if old columns exist)
    -- Map old status values to new status_id
    IF EXISTS (SELECT FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'projects' AND column_name = 'status') THEN
      UPDATE "projects" 
      SET "status_id" = CASE 
        WHEN "status" = 'yet-to-start' THEN 1
        WHEN "status" = 'on-going' THEN 2
        WHEN "status" = 'on-hold' THEN 3
        WHEN "status" = 'completed' THEN 4
        ELSE 1 -- Default to 'Yet to Start'
      END
      WHERE "status_id" IS NULL;
    END IF;

    -- Map old priority values to new priority_id
    IF EXISTS (SELECT FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'projects' AND column_name = 'priority') THEN
      UPDATE "projects" 
      SET "priority_id" = CASE 
        WHEN "priority" = 'low' THEN 1
        WHEN "priority" = 'medium' THEN 2
        WHEN "priority" = 'high' THEN 3
        ELSE 2 -- Default to 'Medium'
      END
      WHERE "priority_id" IS NULL;
    END IF;

    -- Set default price_type_id if price_type exists (you may need to map this based on your data)
    IF EXISTS (SELECT FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'projects' AND column_name = 'price_type') THEN
      UPDATE "projects" 
      SET "price_type_id" = 1 -- Default to first currency
      WHERE "price_type_id" IS NULL AND "price_type" IS NOT NULL;
    END IF;

    -- Set defaults for any remaining NULL values
    UPDATE "projects" SET "status_id" = 1 WHERE "status_id" IS NULL;
    UPDATE "projects" SET "priority_id" = 2 WHERE "priority_id" IS NULL;
    UPDATE "projects" SET "price_type_id" = 1 WHERE "price_type_id" IS NULL;

    -- Now make columns NOT NULL (only if they don't already have NOT NULL constraint)
    ALTER TABLE "projects"
      ALTER COLUMN "status_id" SET NOT NULL,
      ALTER COLUMN "priority_id" SET NOT NULL,
      ALTER COLUMN "price_type_id" SET NOT NULL;

    -- Add foreign key constraints for new columns (if they don't already exist)
    IF NOT EXISTS (
      SELECT 1 FROM information_schema.table_constraints 
      WHERE constraint_name = 'projects_status_id_fkey'
    ) THEN
      ALTER TABLE "projects"
        ADD FOREIGN KEY ("status_id") REFERENCES "master_project_statuses" ("id");
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM information_schema.table_constraints 
      WHERE constraint_name = 'projects_priority_id_fkey'
    ) THEN
      ALTER TABLE "projects"
        ADD FOREIGN KEY ("priority_id") REFERENCES "master_project_priorities" ("id");
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM information_schema.table_constraints 
      WHERE constraint_name = 'projects_price_type_id_fkey'
    ) THEN
      ALTER TABLE "projects"
        ADD FOREIGN KEY ("price_type_id") REFERENCES "master_currencies" ("id");
    END IF;
  END IF;
END $$;

-- 6️⃣ Update Project Tasks Table (only if table exists)

DO $$
BEGIN
  -- Check if project_tasks table exists before altering it
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'project_tasks') THEN
    -- Add new columns to project_tasks table (nullable first for data migration)
    ALTER TABLE "project_tasks"
      ADD COLUMN IF NOT EXISTS "status_id" int,
      ADD COLUMN IF NOT EXISTS "priority_id" int,
      ADD COLUMN IF NOT EXISTS "assigned_to" uuid;

    -- Migrate data from old columns to new columns (if old columns exist)
    -- Map old status values to new status_id
    IF EXISTS (SELECT FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'project_tasks' AND column_name = 'status') THEN
      UPDATE "project_tasks" 
      SET "status_id" = CASE 
        WHEN "status" = 'yet-to-start' THEN 1
        WHEN "status" = 'on-going' THEN 2
        WHEN "status" = 'on-hold' THEN 3
        WHEN "status" = 'completed' THEN 4
        ELSE 1 -- Default to 'Yet to Start'
      END
      WHERE "status_id" IS NULL;
    END IF;

    -- Map old priority values to new priority_id
    IF EXISTS (SELECT FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'project_tasks' AND column_name = 'priority') THEN
      UPDATE "project_tasks" 
      SET "priority_id" = CASE 
        WHEN "priority" = 'low' THEN 1
        WHEN "priority" = 'medium' THEN 2
        WHEN "priority" = 'high' THEN 3
        ELSE 2 -- Default to 'Medium'
      END
      WHERE "priority_id" IS NULL;
    END IF;

    -- Set defaults for any remaining NULL values
    UPDATE "project_tasks" SET "status_id" = 1 WHERE "status_id" IS NULL;
    UPDATE "project_tasks" SET "priority_id" = 2 WHERE "priority_id" IS NULL;

    -- Now make columns NOT NULL (only if they don't already have NOT NULL constraint)
    ALTER TABLE "project_tasks"
      ALTER COLUMN "status_id" SET NOT NULL,
      ALTER COLUMN "priority_id" SET NOT NULL;

    -- Add foreign key constraints for new columns (if they don't already exist)
    IF NOT EXISTS (
      SELECT 1 FROM information_schema.table_constraints 
      WHERE constraint_name = 'project_tasks_status_id_fkey'
    ) THEN
      ALTER TABLE "project_tasks"
        ADD FOREIGN KEY ("status_id") REFERENCES "master_task_statuses" ("id");
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM information_schema.table_constraints 
      WHERE constraint_name = 'project_tasks_priority_id_fkey'
    ) THEN
      ALTER TABLE "project_tasks"
        ADD FOREIGN KEY ("priority_id") REFERENCES "master_project_priorities" ("id");
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM information_schema.table_constraints 
      WHERE constraint_name = 'project_tasks_assigned_to_fkey'
    ) THEN
      ALTER TABLE "project_tasks"
        ADD FOREIGN KEY ("assigned_to") REFERENCES "employee_informations" ("id");
    END IF;
  END IF;
END $$;

-- Note: The old "status", "priority", "price_type", and "assignee_ids" columns will remain for now
-- You can drop them in a separate migration after verifying data migration is successful

-- 7️⃣ Create Indexes for Junction Tables

-- Indexes for project_team_members
CREATE INDEX "idx_project_team_members_project_id" ON "project_team_members" ("project_id");
CREATE INDEX "idx_project_team_members_employee_id" ON "project_team_members" ("employee_id");
CREATE INDEX "idx_project_team_members_is_deleted" ON "project_team_members" ("is_deleted");
CREATE INDEX "idx_project_team_members_is_active" ON "project_team_members" ("is_active");

-- Indexes for project_team_heads
CREATE INDEX "idx_project_team_heads_project_id" ON "project_team_heads" ("project_id");
CREATE INDEX "idx_project_team_heads_employee_id" ON "project_team_heads" ("employee_id");
CREATE INDEX "idx_project_team_heads_is_deleted" ON "project_team_heads" ("is_deleted");
CREATE INDEX "idx_project_team_heads_is_active" ON "project_team_heads" ("is_active");

-- Indexes for project_managers
CREATE INDEX "idx_project_managers_project_id" ON "project_managers" ("project_id");
CREATE INDEX "idx_project_managers_employee_id" ON "project_managers" ("employee_id");
CREATE INDEX "idx_project_managers_is_deleted" ON "project_managers" ("is_deleted");
CREATE INDEX "idx_project_managers_is_active" ON "project_managers" ("is_active");

-- Indexes for projects table new columns (only if table exists)
DO $$
BEGIN
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'projects') THEN
    IF NOT EXISTS (SELECT FROM pg_indexes WHERE indexname = 'idx_projects_status_id') THEN
      CREATE INDEX "idx_projects_status_id" ON "projects" ("status_id");
    END IF;
    IF NOT EXISTS (SELECT FROM pg_indexes WHERE indexname = 'idx_projects_priority_id') THEN
      CREATE INDEX "idx_projects_priority_id" ON "projects" ("priority_id");
    END IF;
    IF NOT EXISTS (SELECT FROM pg_indexes WHERE indexname = 'idx_projects_price_type_id') THEN
      CREATE INDEX "idx_projects_price_type_id" ON "projects" ("price_type_id");
    END IF;
  END IF;
END $$;

-- Indexes for project_tasks table new columns (only if table exists)
DO $$
BEGIN
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'project_tasks') THEN
    IF NOT EXISTS (SELECT FROM pg_indexes WHERE indexname = 'idx_project_tasks_status_id') THEN
      CREATE INDEX "idx_project_tasks_status_id" ON "project_tasks" ("status_id");
    END IF;
    IF NOT EXISTS (SELECT FROM pg_indexes WHERE indexname = 'idx_project_tasks_priority_id') THEN
      CREATE INDEX "idx_project_tasks_priority_id" ON "project_tasks" ("priority_id");
    END IF;
    IF NOT EXISTS (SELECT FROM pg_indexes WHERE indexname = 'idx_project_tasks_assigned_to') THEN
      CREATE INDEX "idx_project_tasks_assigned_to" ON "project_tasks" ("assigned_to");
    END IF;
  END IF;
END $$;


-- ==========================================
-- MIGRATION: Create Project Notes and Tasks Tables
-- ==========================================

-- 1️⃣ Create project_notes table
CREATE TABLE "project_notes" (
  "id" uuid PRIMARY KEY NOT NULL,
  "project_id" uuid NOT NULL,
  "title" varchar(255) NOT NULL,
  "description" text,
  "is_active" bool DEFAULT true,
  "is_deleted" bool DEFAULT false,
  "created_by" uuid,
  "created_at" timestamp,
  "updated_by" uuid,
  "updated_at" timestamp,
  "deleted_by" uuid,
  "deleted_at" timestamp
);

-- 2️⃣ Create project_tasks table
CREATE TABLE "project_tasks" (
  "id" uuid PRIMARY KEY NOT NULL,
  "project_id" uuid NOT NULL,
  "title" varchar(255) NOT NULL,
  "description" text,
  "status" varchar(20) NOT NULL CHECK ("status" IN ('on-going', 'completed', 'on-hold', 'yet-to-start')),
  "priority" varchar(20) NOT NULL CHECK ("priority" IN ('high', 'medium', 'low')),
  "estimated_hr" varchar(50),
  "actual_hr" varchar(50),
  "assignee_ids" jsonb DEFAULT '[]'::jsonb,
  "is_active" bool DEFAULT true,
  "is_deleted" bool DEFAULT false,
  "created_by" uuid,
  "created_at" timestamp,
  "updated_by" uuid,
  "updated_at" timestamp,
  "deleted_by" uuid,
  "deleted_at" timestamp
);

-- 3️⃣ Foreign Key Relationships for project_notes
ALTER TABLE "project_notes" 
  ADD FOREIGN KEY ("project_id") REFERENCES "projects" ("id") ON DELETE CASCADE,
  ADD FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("updated_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("deleted_by") REFERENCES "auth"."users" ("id");

-- 4️⃣ Foreign Key Relationships for project_tasks
ALTER TABLE "project_tasks" 
  ADD FOREIGN KEY ("project_id") REFERENCES "projects" ("id") ON DELETE CASCADE,
  ADD FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("updated_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("deleted_by") REFERENCES "auth"."users" ("id");

-- 5️⃣ Indexes for project_notes
CREATE INDEX "idx_project_notes_project_id" ON "project_notes" ("project_id");
CREATE INDEX "idx_project_notes_created_at" ON "project_notes" ("created_at" DESC);
CREATE INDEX "idx_project_notes_is_deleted" ON "project_notes" ("is_deleted");

-- 6️⃣ Indexes for project_tasks
CREATE INDEX "idx_project_tasks_project_id" ON "project_tasks" ("project_id");
CREATE INDEX "idx_project_tasks_status" ON "project_tasks" ("status");
CREATE INDEX "idx_project_tasks_priority" ON "project_tasks" ("priority");
CREATE INDEX "idx_project_tasks_created_at" ON "project_tasks" ("created_at" DESC);
CREATE INDEX "idx_project_tasks_is_deleted" ON "project_tasks" ("is_deleted");
CREATE INDEX "idx_project_tasks_assignee_ids" ON "project_tasks" USING GIN ("assignee_ids");


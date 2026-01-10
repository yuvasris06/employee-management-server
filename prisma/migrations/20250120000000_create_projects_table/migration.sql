-- ==========================================
-- MIGRATION: Create Projects Table
-- ==========================================

-- 1️⃣ Create projects table
CREATE TABLE "projects" (
  "id" uuid PRIMARY KEY NOT NULL,
  "workspace_id" uuid NOT NULL,
  "project_name" varchar(255) NOT NULL,
  "client_name" varchar(255),
  "project_value" integer,
  "price_type" varchar(50),
  "start_date" date,
  "end_date" date,
  "deadline" date,
  "status" varchar(20) NOT NULL CHECK ("status" IN ('on-going', 'completed', 'on-hold', 'yet-to-start')),
  "priority" varchar(20) NOT NULL CHECK ("priority" IN ('high', 'medium', 'low')),
  "description" text,
  "completion" integer DEFAULT 0,
  "team_head_ids" jsonb DEFAULT '[]'::jsonb,
  "team_member_ids" jsonb DEFAULT '[]'::jsonb,
  "project_manager_ids" jsonb DEFAULT '[]'::jsonb,
  "is_active" bool DEFAULT true,
  "is_deleted" bool DEFAULT false,
  "created_by" uuid,
  "created_at" timestamp,
  "updated_by" uuid,
  "updated_at" timestamp,
  "deleted_by" uuid,
  "deleted_at" timestamp
);

-- 2️⃣ Foreign Key Relationships
ALTER TABLE "projects" 
  ADD FOREIGN KEY ("workspace_id") REFERENCES "workspaces" ("id"),
  ADD FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("updated_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("deleted_by") REFERENCES "auth"."users" ("id");

-- 3️⃣ Indexes for better query performance
CREATE INDEX "idx_projects_workspace_id" ON "projects" ("workspace_id");
CREATE INDEX "idx_projects_status" ON "projects" ("status");
CREATE INDEX "idx_projects_priority" ON "projects" ("priority");
CREATE INDEX "idx_projects_created_at" ON "projects" ("created_at" DESC);
CREATE INDEX "idx_projects_is_deleted" ON "projects" ("is_deleted");
CREATE INDEX "idx_projects_team_head_ids" ON "projects" USING GIN ("team_head_ids");
CREATE INDEX "idx_projects_team_member_ids" ON "projects" USING GIN ("team_member_ids");
CREATE INDEX "idx_projects_project_manager_ids" ON "projects" USING GIN ("project_manager_ids");


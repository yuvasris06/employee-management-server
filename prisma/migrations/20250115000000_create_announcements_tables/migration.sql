-- ==========================================
-- MIGRATION: Create Announcements Tables
-- ==========================================

-- 1️⃣ Create announcements table
CREATE TABLE "announcements" (
  "id" uuid PRIMARY KEY NOT NULL,
  "workspace_id" uuid NOT NULL,
  "title" varchar(255) NOT NULL,
  "description" text,
  "scheduled_date" timestamp,
  "target_type" varchar(20) NOT NULL CHECK ("target_type" IN ('all', 'department', 'employee')),
  "target_ids" jsonb DEFAULT '[]'::jsonb,
  "is_active" bool DEFAULT true,
  "is_deleted" bool DEFAULT false,
  "created_by" uuid,
  "created_at" timestamp DEFAULT NOW(),
  "updated_by" uuid,
  "updated_at" timestamp DEFAULT NOW(),
  "deleted_by" uuid,
  "deleted_at" timestamp
);

-- 2️⃣ Create announcement_attachments table (for file uploads)
CREATE TABLE "announcement_attachments" (
  "id" uuid PRIMARY KEY NOT NULL,
  "announcement_id" uuid NOT NULL,
  "document_url" varchar(500) NOT NULL,
  "file_name" varchar(255),
  "file_size" integer,
  "file_type" varchar(100),
  "meta_data" jsonb,
  "is_active" bool DEFAULT true,
  "is_deleted" bool DEFAULT false,
  "created_by" uuid,
  "created_at" timestamp DEFAULT NOW(),
  "updated_by" uuid,
  "updated_at" timestamp DEFAULT NOW(),
  "deleted_by" uuid,
  "deleted_at" timestamp
);

-- 3️⃣ Foreign Key Relationships

-- announcements table foreign keys
ALTER TABLE "announcements" 
  ADD FOREIGN KEY ("workspace_id") REFERENCES "workspaces" ("id"),
  ADD FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("updated_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("deleted_by") REFERENCES "auth"."users" ("id");

-- announcement_attachments table foreign keys
ALTER TABLE "announcement_attachments"
  ADD FOREIGN KEY ("announcement_id") REFERENCES "announcements" ("id") ON DELETE CASCADE,
  ADD FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("updated_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("deleted_by") REFERENCES "auth"."users" ("id");

-- 4️⃣ Indexes for better query performance
CREATE INDEX "idx_announcements_workspace_id" ON "announcements" ("workspace_id");
CREATE INDEX "idx_announcements_target_type" ON "announcements" ("target_type");
CREATE INDEX "idx_announcements_created_at" ON "announcements" ("created_at" DESC);
CREATE INDEX "idx_announcements_is_deleted" ON "announcements" ("is_deleted");
CREATE INDEX "idx_announcements_target_ids" ON "announcements" USING GIN ("target_ids");

CREATE INDEX "idx_announcement_attachments_announcement_id" ON "announcement_attachments" ("announcement_id");


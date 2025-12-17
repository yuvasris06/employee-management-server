-- ==========================================
-- MIGRATION: Create Asset Management Tables
-- ==========================================

-- 1️⃣ Create assets_informations table
CREATE TABLE "assets_informations" (
  "id" uuid PRIMARY KEY NOT NULL,
  "workspace_id" uuid,
  "asset_tag" varchar(255) UNIQUE,
  "asset_name" varchar(255) NOT NULL,
  "model_name" varchar(255),
  "category" varchar(255),
  "asset_type" varchar(255),
  "amount" int,
  "identification_name" varchar(255),
  "identification_type" varchar(255),
  "condition" varchar(255),
  "remarks" text,
  "is_active" bool DEFAULT true,
  "is_deleted" bool DEFAULT false,
  "created_by" uuid,
  "created_at" timestamp,
  "updated_by" uuid,
  "updated_at" timestamp,
  "deleted_by" uuid,
  "deleted_at" timestamp
);

-- 2️⃣ Create asset_images table
CREATE TABLE "asset_images" (
  "id" uuid PRIMARY KEY NOT NULL,
  "asset_id" uuid,
  "document_url" varchar(255),
  "meta_data" jsonb,
  "is_active" bool DEFAULT true,
  "is_deleted" bool DEFAULT false,
  "created_by" uuid,
  "created_at" timestamp,
  "updated_by" uuid,
  "updated_at" timestamp,
  "deleted_by" uuid,
  "deleted_at" timestamp
);

-- 3️⃣ Create asset_user_informations table
CREATE TABLE "asset_user_informations" (
  "id" uuid PRIMARY KEY NOT NULL,
  "asset_id" uuid,
  "assigned_to" uuid,
  "assigned_by" uuid,
  "maintained_by" uuid,
  "assigned_from" date,
  "assigned_until" date,
  "remarks" text,
  "is_active" bool DEFAULT true,
  "is_deleted" bool DEFAULT false,
  "created_by" uuid,
  "created_at" timestamp,
  "updated_by" uuid,
  "updated_at" timestamp,
  "deleted_by" uuid,
  "deleted_at" timestamp
);

-- 4️⃣ Foreign Key Relationships

-- assets_informations table foreign keys
ALTER TABLE "assets_informations" 
  ADD FOREIGN KEY ("workspace_id") REFERENCES "workspaces" ("id"),
  ADD FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("updated_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("deleted_by") REFERENCES "auth"."users" ("id");

-- asset_images table foreign keys
ALTER TABLE "asset_images"
  ADD FOREIGN KEY ("asset_id") REFERENCES "assets_informations" ("id"),
  ADD FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("updated_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("deleted_by") REFERENCES "auth"."users" ("id");

-- asset_user_informations table foreign keys
ALTER TABLE "asset_user_informations"
  ADD FOREIGN KEY ("asset_id") REFERENCES "assets_informations" ("id"),
  ADD FOREIGN KEY ("assigned_to") REFERENCES "employee_informations" ("id"),
  ADD FOREIGN KEY ("assigned_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("maintained_by") REFERENCES "employee_informations" ("id"),
  ADD FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("updated_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("deleted_by") REFERENCES "auth"."users" ("id");


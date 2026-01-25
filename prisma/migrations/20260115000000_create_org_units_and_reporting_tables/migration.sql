-- ==========================================
-- MIGRATION: Create org_units, org_unit_heads, org_unit_employees, and employee_reporting tables
-- ==========================================

-- 1️⃣ Create org_units table
CREATE TABLE "org_units" (
  "id" uuid PRIMARY KEY NOT NULL,
  "workspace_id" uuid NOT NULL,
  "parent_org_unit_id" uuid,
  "name" varchar(255) NOT NULL,
  "description" varchar(255),
  "is_active" bool DEFAULT true,
  "is_deleted" bool DEFAULT false,
  "created_by" uuid,
  "created_at" timestamp,
  "updated_by" uuid,
  "updated_at" timestamp,
  "deleted_by" uuid,
  "deleted_at" timestamp
);

-- 2️⃣ Create org_unit_heads table
CREATE TABLE "org_unit_heads" (
  "id" uuid PRIMARY KEY NOT NULL,
  "workspace_id" uuid NOT NULL,
  "org_unit_id" uuid NOT NULL,
  "employee_id" uuid NOT NULL,
  "effective_from" date DEFAULT CURRENT_DATE,
  "effective_to" date,
  "is_active" bool DEFAULT true,
  "is_deleted" bool DEFAULT false,
  "created_by" uuid,
  "created_at" timestamp,
  "updated_by" uuid,
  "updated_at" timestamp,
  "deleted_by" uuid,
  "deleted_at" timestamp
);

-- 3️⃣ Create org_unit_employees table
CREATE TABLE "org_unit_employees" (
  "id" uuid PRIMARY KEY NOT NULL,
  "workspace_id" uuid NOT NULL,
  "org_unit_id" uuid NOT NULL,
  "employee_id" uuid NOT NULL,
  "is_primary" bool DEFAULT false,
  "effective_from" date DEFAULT CURRENT_DATE,
  "effective_to" date,
  "is_active" bool DEFAULT true,
  "is_deleted" bool DEFAULT false,
  "created_by" uuid,
  "created_at" timestamp,
  "updated_by" uuid,
  "updated_at" timestamp,
  "deleted_by" uuid,
  "deleted_at" timestamp
);

-- 4️⃣ Create employee_reporting table
CREATE TABLE "employee_reporting" (
  "id" uuid PRIMARY KEY NOT NULL,
  "workspace_id" uuid NOT NULL,
  "employee_id" uuid NOT NULL,
  "manager_id" uuid,
  "effective_from" date DEFAULT CURRENT_DATE,
  "effective_to" date,
  "is_active" bool DEFAULT true,
  "is_deleted" bool DEFAULT false,
  "created_by" uuid,
  "created_at" timestamp,
  "updated_by" uuid,
  "updated_at" timestamp,
  "deleted_by" uuid,
  "deleted_at" timestamp
);

-- 5️⃣ Foreign Key Relationships for org_units
ALTER TABLE "org_units"
  ADD FOREIGN KEY ("workspace_id") REFERENCES "workspaces" ("id"),
  ADD FOREIGN KEY ("parent_org_unit_id") REFERENCES "org_units" ("id"),
  ADD FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("updated_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("deleted_by") REFERENCES "auth"."users" ("id");

-- 6️⃣ Foreign Key Relationships for org_unit_heads
ALTER TABLE "org_unit_heads"
  ADD FOREIGN KEY ("workspace_id") REFERENCES "workspaces" ("id"),
  ADD FOREIGN KEY ("org_unit_id") REFERENCES "org_units" ("id"),
  ADD FOREIGN KEY ("employee_id") REFERENCES "employee_informations" ("id"),
  ADD FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("updated_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("deleted_by") REFERENCES "auth"."users" ("id");

-- 7️⃣ Foreign Key Relationships for org_unit_employees
ALTER TABLE "org_unit_employees"
  ADD FOREIGN KEY ("workspace_id") REFERENCES "workspaces" ("id"),
  ADD FOREIGN KEY ("org_unit_id") REFERENCES "org_units" ("id"),
  ADD FOREIGN KEY ("employee_id") REFERENCES "employee_informations" ("id"),
  ADD FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("updated_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("deleted_by") REFERENCES "auth"."users" ("id");

-- 8️⃣ Foreign Key Relationships for employee_reporting
ALTER TABLE "employee_reporting"
  ADD FOREIGN KEY ("workspace_id") REFERENCES "workspaces" ("id"),
  ADD FOREIGN KEY ("employee_id") REFERENCES "employee_informations" ("id"),
  ADD FOREIGN KEY ("manager_id") REFERENCES "employee_informations" ("id"),
  ADD FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("updated_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("deleted_by") REFERENCES "auth"."users" ("id");

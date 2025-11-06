-- ==========================================
-- MIGRATION: From old schema to new schema
-- ==========================================

-- 1️⃣ Drop the old employee_details table
DROP TABLE IF EXISTS "employee_details" CASCADE;

-- 2️⃣ Add new columns to employee_informations
ALTER TABLE "employee_informations"
  ADD COLUMN "emergency_number" varchar(255) UNIQUE,
  ADD COLUMN "nationality" varchar(255),
  ADD COLUMN "blood_group" varchar(255),
  ADD COLUMN "marital_status" varchar(255),
  ADD COLUMN "religion" varchar(255),
  ADD COLUMN "date_of_birth" date;

-- 3️⃣ Create new employee-related tables

CREATE TABLE "employee_address" (
  "id" uuid PRIMARY KEY,
  "emp_id" uuid,
  "permanent_address" varchar(255),
  "current_address" varchar(255),
  "pincode" int,
  "is_active" bool DEFAULT true,
  "is_deleted" bool DEFAULT false,
  "created_by" uuid,
  "created_at" timestamp,
  "updated_by" uuid,
  "updated_at" timestamp,
  "deleted_by" uuid,
  "deleted_at" timestamp
);

CREATE TABLE "employee_bank_details" (
  "id" uuid PRIMARY KEY,
  "emp_id" uuid,
  "bank_name" varchar(255) UNIQUE,
  "branch_name" varchar(255) UNIQUE,
  "account_no" int,
  "ifsc_code" int,
  "is_active" bool DEFAULT true,
  "is_deleted" bool DEFAULT false,
  "created_by" uuid,
  "created_at" timestamp,
  "updated_by" uuid,
  "updated_at" timestamp,
  "deleted_by" uuid,
  "deleted_at" timestamp
);

CREATE TABLE "employee_salary_information" (
  "id" uuid PRIMARY KEY,
  "emp_id" uuid,
  "payment_cycle" varchar(255),
  "basic_salary" int,
  "probation_period" date,
  "hra" int,
  "is_active" bool DEFAULT true,
  "is_deleted" bool DEFAULT false,
  "created_by" uuid,
  "created_at" timestamp,
  "updated_by" uuid,
  "updated_at" timestamp,
  "deleted_by" uuid,
  "deleted_at" timestamp
);

CREATE TABLE "employee_allowances" (
  "id" uuid PRIMARY KEY,
  "emp_id" uuid,
  "allowance_name" varchar(255),
  "allowance_amount" int,
  "allowance_description" varchar(255),
  "is_active" bool DEFAULT true,
  "is_deleted" bool DEFAULT false,
  "created_by" uuid,
  "created_at" timestamp,
  "updated_by" uuid,
  "updated_at" timestamp,
  "deleted_by" uuid,
  "deleted_at" timestamp
);

CREATE TABLE "employee_documents" (
  "id" uuid PRIMARY KEY NOT NULL,
  "emp_id" uuid,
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

CREATE TABLE "employee_work_details" (
  "id" uuid PRIMARY KEY,
  "emp_id" uuid,
  "department" int,
  "designation" int,
  "shift" uuid,
  "role" varchar(255),
  "work_location" varchar(255),
  "joining_date" date,
  "work_type" varchar(255),
  "work_email" varchar(255) UNIQUE,
  "is_active" bool DEFAULT true,
  "is_deleted" bool DEFAULT false,
  "created_by" uuid,
  "created_at" timestamp,
  "updated_by" uuid,
  "updated_at" timestamp,
  "deleted_by" uuid,
  "deleted_at" timestamp
);

-- 4️⃣ Foreign Key Relationships for new tables

-- employee_address
ALTER TABLE "employee_address" 
  ADD FOREIGN KEY ("emp_id") REFERENCES "employee_informations" ("id"),
  ADD FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("updated_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("deleted_by") REFERENCES "auth"."users" ("id");

-- employee_bank_details
ALTER TABLE "employee_bank_details"
  ADD FOREIGN KEY ("emp_id") REFERENCES "employee_informations" ("id"),
  ADD FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("updated_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("deleted_by") REFERENCES "auth"."users" ("id");

-- employee_salary_information
ALTER TABLE "employee_salary_information"
  ADD FOREIGN KEY ("emp_id") REFERENCES "employee_informations" ("id"),
  ADD FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("updated_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("deleted_by") REFERENCES "auth"."users" ("id");

-- employee_allowances
ALTER TABLE "employee_allowances"
  ADD FOREIGN KEY ("emp_id") REFERENCES "employee_informations" ("id"),
  ADD FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("updated_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("deleted_by") REFERENCES "auth"."users" ("id");

-- employee_documents
ALTER TABLE "employee_documents"
  ADD FOREIGN KEY ("emp_id") REFERENCES "employee_informations" ("id"),
  ADD FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("updated_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("deleted_by") REFERENCES "auth"."users" ("id");

-- employee_work_details
ALTER TABLE "employee_work_details"
  ADD FOREIGN KEY ("emp_id") REFERENCES "employee_informations" ("id"),
  ADD FOREIGN KEY ("department") REFERENCES "master_departments" ("id"),
  ADD FOREIGN KEY ("designation") REFERENCES "master_designations" ("id"),
  ADD FOREIGN KEY ("shift") REFERENCES "workspace_shifts" ("id"),
  ADD FOREIGN KEY ("created_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("updated_by") REFERENCES "auth"."users" ("id"),
  ADD FOREIGN KEY ("deleted_by") REFERENCES "auth"."users" ("id");

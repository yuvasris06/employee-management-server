-- Add new column to employee_informations
ALTER TABLE "employee_informations"
  ADD COLUMN "employee_code" varchar(255) UNIQUE;
-- 1️⃣ Drop the unique constraint on work_email (if it exists)
ALTER TABLE employee_work_details 
DROP CONSTRAINT IF EXISTS employee_work_details_work_email_key;

-- 2️⃣ Drop the work_email column itself
ALTER TABLE employee_work_details 
DROP COLUMN IF EXISTS work_email;

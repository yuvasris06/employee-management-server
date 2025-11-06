-- 1️⃣ Drop the existing unique constraints
ALTER TABLE employee_bank_details 
DROP CONSTRAINT IF EXISTS employee_bank_details_bank_name_key;

ALTER TABLE employee_bank_details 
DROP CONSTRAINT IF EXISTS employee_bank_details_branch_name_key;

-- 2️⃣ Add a unique constraint on the account_no column
ALTER TABLE employee_bank_details 
ADD CONSTRAINT employee_bank_details_account_no_key UNIQUE (account_no);

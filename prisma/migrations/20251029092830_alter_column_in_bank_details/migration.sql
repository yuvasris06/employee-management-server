ALTER TABLE employee_bank_details
ALTER COLUMN ifsc_code TYPE VARCHAR(30)
USING ifsc_code::text;

ALTER TABLE employee_bank_details
ALTER COLUMN account_no TYPE VARCHAR(30)
USING account_no::text;
-- ==========================================
-- MIGRATION: Add More Task Statuses to master_task_statuses
-- ==========================================

-- Insert additional task statuses
INSERT INTO "master_task_statuses" ("id", "name", "description", "is_active", "created_at", "updated_at")
VALUES 
  (5, 'In Review', 'Task is under review by team lead or manager', true, NOW(), NOW()),
  (6, 'Testing', 'Task is currently being tested for quality assurance', true, NOW(), NOW()),
  (7, 'Blocked', 'Task is blocked due to dependencies or issues', true, NOW(), NOW()),
  (8, 'Cancelled', 'Task has been cancelled and will not be completed', true, NOW(), NOW()),
  (9, 'Reopened', 'Task was completed but has been reopened for additional work', true, NOW(), NOW()),
  (10, 'Pending Approval', 'Task is waiting for approval before proceeding', true, NOW(), NOW()),
  (11, 'Ready for Testing', 'Task development is complete and ready for testing', true, NOW(), NOW()),
  (12, 'Deferred', 'Task has been deferred to a later date', true, NOW(), NOW())
ON CONFLICT ("id") DO NOTHING;


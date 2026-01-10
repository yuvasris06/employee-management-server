import { sequelize } from '@utils';
import { v4 as uuidv4 } from 'uuid';
import { AppError } from '@helpers';
import { ProjectTasks } from '@services';
import {
  master_task_status,
  master_project_priority,
  project,
  employee_information,
  user,
} from '@models';
import { Op } from 'sequelize';

interface CreateTaskPayload {
  projectId: string;
  title: string;
  description?: string;
  status?: string | number; // Accept either status name or status_id
  statusId?: number;
  priority?: string | number; // Accept either priority name or priority_id
  priorityId?: number;
  estimatedHr?: string;
  actualHr?: string;
  assignedTo?: string; // Single employee ID (UUID)
  createdBy: string;
  workspaceId: string;
}

interface UpdateTaskPayload {
  title?: string;
  description?: string;
  status?: string | number;
  statusId?: number;
  priority?: string | number;
  priorityId?: number;
  estimatedHr?: string;
  actualHr?: string;
  assignedTo?: string;
  updatedBy: string;
  workspaceId: string;
}

/**
 * Resolve status ID from status name or return the ID if already provided
 */
async function resolveStatusId(status?: string | number, statusId?: number): Promise<number> {
  // Check if statusId is provided (including 0)
  if (statusId !== undefined && statusId !== null) {
    return statusId;
  }

  if (!status && status !== 0) {
    throw new AppError(400, 'Status or statusId is required', 'MISSING_STATUS');
  }

  // If it's already a number, return it
  if (typeof status === 'number') {
    return status;
  }

  // Normalize status name for better matching (database has "Yet to Start" but frontend sends "yet-to-start")
  // Create multiple variations for matching
  const statusVariations = [
    status.trim(), // Original
    status.trim().toLowerCase(), // Lowercase
    status.trim().toUpperCase(), // Uppercase
    status.trim().toLowerCase().replace(/-/g, ' '), // Hyphens to spaces: "yet-to-start" → "yet to start"
    status.trim().replace(/-/g, ' '), // Hyphens to spaces (preserve case): "Yet-to-Start" → "Yet to Start"
    status.trim().replace(/\s+/g, '-'), // Spaces to hyphens: "Yet to Start" → "Yet-to-Start"
    status.trim().toLowerCase().replace(/\s+/g, '-'), // Spaces to hyphens lowercase: "yet to start" → "yet-to-start"
    status.trim().replace(/\s+/g, '-').toLowerCase(), // Spaces to hyphens then lowercase
    status.trim().replace(/_/g, '-'), // Underscores to hyphens
    status.trim().replace(/_/g, ' '), // Underscores to spaces
  ];

  // Remove duplicates
  const uniqueVariations = [...new Set(statusVariations)];

  console.log('[resolveStatusId] Looking up status:', {
    original: status,
    variations: uniqueVariations,
  });

  // Look up the status directly in the database (case-insensitive with multiple matching strategies)
  // Database has "Yet to Start" (with spaces) but frontend might send "yet-to-start" (with hyphens)
  let statusRecord = await master_task_status.findOne({
    where: {
      [Op.and]: [
        {
          [Op.or]: uniqueVariations.map(variation => ({
            name: { [Op.iLike]: variation },
          })),
        },
        { is_active: true },
      ],
    },
    attributes: ['id', 'name'],
    raw: false, // Ensure we get a Sequelize model instance
  });

  if (!statusRecord) {
    // Get available statuses for better error message
    const availableStatuses = await master_task_status.findAll({
      where: { is_active: true },
      attributes: ['id', 'name'],
      order: [['id', 'ASC']],
      raw: true, // Use raw to get plain objects for easier mapping
    });

    // Properly extract names from the results
    const statusNames = availableStatuses
      .map((s: any) => {
        // Handle both raw and Sequelize model instances
        if (s && typeof s === 'object') {
          const name = s.name || (s.dataValues && s.dataValues.name);
          return name ? String(name).trim() : null;
        }
        return null;
      })
      .filter((name: string | null) => name !== null && name !== undefined && name !== '')
      .join(', ');

    console.log(
      '[resolveStatusId] Available statuses from DB:',
      JSON.stringify(availableStatuses, null, 2)
    );
    console.log('[resolveStatusId] Extracted status names:', statusNames);
    console.log('[resolveStatusId] First status record structure:', availableStatuses[0]);

    throw new AppError(
      400,
      `Invalid status: "${status}". Available statuses: ${statusNames || 'none found'}. You can also provide statusId directly.`,
      'INVALID_STATUS'
    );
  }

  // Get the ID - try multiple ways to access it
  const statusRecordJson = (statusRecord as any).toJSON
    ? (statusRecord as any).toJSON()
    : statusRecord;
  const resolvedStatusId =
    statusRecordJson?.id ?? (statusRecord as any).id ?? (statusRecord as any).getDataValue?.('id');

  console.log('[resolveStatusId] Status record:', {
    record: statusRecordJson,
    id: resolvedStatusId,
    hasToJSON: !!(statusRecord as any).toJSON,
  });

  if (resolvedStatusId === undefined || resolvedStatusId === null) {
    console.error('[resolveStatusId] Status record found but ID is missing:', statusRecord);
    throw new AppError(
      500,
      `Status record found but ID is missing for status: "${status}"`,
      'STATUS_ID_MISSING'
    );
  }

  return resolvedStatusId;
}

/**
 * Resolve priority ID from priority name or return the ID if already provided
 */
async function resolvePriorityId(priority?: string | number, priorityId?: number): Promise<number> {
  // Check if priorityId is provided (including 0)
  if (priorityId !== undefined && priorityId !== null) {
    return priorityId;
  }

  if (!priority && priority !== 0) {
    throw new AppError(400, 'Priority or priorityId is required', 'MISSING_PRIORITY');
  }

  // If it's already a number, return it
  if (typeof priority === 'number') {
    return priority;
  }

  // Look up the priority directly in the database (case-insensitive)
  const priorityRecord = await master_project_priority.findOne({
    where: {
      name: { [Op.iLike]: priority.trim() },
      is_active: true,
    },
    attributes: ['id', 'name'],
    raw: false, // Ensure we get a Sequelize model instance
  });

  if (!priorityRecord) {
    // Get available priorities for better error message
    const availablePriorities = await master_project_priority.findAll({
      where: { is_active: true },
      attributes: ['id', 'name'],
      order: [['id', 'ASC']],
    });
    const priorityNames = availablePriorities.map((p: any) => p.name).join(', ');
    throw new AppError(
      400,
      `Invalid priority: "${priority}". Available priorities: ${priorityNames || 'none found'}. You can also provide priorityId directly.`,
      'INVALID_PRIORITY'
    );
  }

  // Get the ID - try multiple ways to access it
  const priorityRecordJson = (priorityRecord as any).toJSON
    ? (priorityRecord as any).toJSON()
    : priorityRecord;
  const resolvedPriorityId =
    priorityRecordJson?.id ??
    (priorityRecord as any).id ??
    (priorityRecord as any).getDataValue?.('id');

  console.log('[resolvePriorityId] Priority record:', {
    record: priorityRecordJson,
    id: resolvedPriorityId,
    hasToJSON: !!(priorityRecord as any).toJSON,
  });

  if (resolvedPriorityId === undefined || resolvedPriorityId === null) {
    console.error('[resolvePriorityId] Priority record found but ID is missing:', priorityRecord);
    throw new AppError(
      500,
      `Priority record found but ID is missing for priority: "${priority}"`,
      'PRIORITY_ID_MISSING'
    );
  }

  return resolvedPriorityId;
}

export const createTask = async (payload: CreateTaskPayload) => {
  // Validate createdBy is provided
  if (!payload.createdBy) {
    throw new AppError(400, 'Created by user ID is required', 'MISSING_CREATED_BY');
  }

  // Validate that at least status or statusId is provided
  if (
    (!payload.status || payload.status === '') &&
    (payload.statusId === undefined || payload.statusId === null)
  ) {
    throw new AppError(
      400,
      'Either status (name) or statusId (number) is required',
      'MISSING_STATUS'
    );
  }

  // Validate that at least priority or priorityId is provided
  if (
    (!payload.priority || payload.priority === '') &&
    (payload.priorityId === undefined || payload.priorityId === null)
  ) {
    throw new AppError(
      400,
      'Either priority (name) or priorityId (number) is required',
      'MISSING_PRIORITY'
    );
  }

  // Resolve status and priority IDs
  let statusId: number;
  let priorityId: number;

  try {
    statusId = await resolveStatusId(payload.status, payload.statusId);
    if (statusId === undefined || statusId === null) {
      throw new AppError(
        400,
        `Failed to resolve statusId for status: "${payload.status}"`,
        'STATUS_ID_RESOLUTION_FAILED'
      );
    }
  } catch (error: any) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(
      400,
      `Status resolution failed: ${error.message}`,
      'STATUS_RESOLUTION_FAILED'
    );
  }

  try {
    priorityId = await resolvePriorityId(payload.priority, payload.priorityId);
    if (priorityId === undefined || priorityId === null) {
      throw new AppError(
        400,
        `Failed to resolve priorityId for priority: "${payload.priority}"`,
        'PRIORITY_ID_RESOLUTION_FAILED'
      );
    }
  } catch (error: any) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(
      400,
      `Priority resolution failed: ${error.message}`,
      'PRIORITY_RESOLUTION_FAILED'
    );
  }

  // Validate project exists BEFORE any database operations
  let existingProject;
  try {
    existingProject = await project.findOne({
      where: { id: payload.projectId, is_deleted: false },
      attributes: ['id'],
    });
  } catch (error: any) {
    console.error('[createTask] Error validating project:', error);
    throw new AppError(500, 'Failed to validate project', 'PROJECT_VALIDATION_FAILED');
  }

  if (!existingProject) {
    throw new AppError(404, 'Project not found', 'PROJECT_NOT_FOUND');
  }

  // Validate assigned employee exists (if provided)
  if (payload.assignedTo) {
    let existingEmployee;
    try {
      existingEmployee = await employee_information.findOne({
        where: { id: payload.assignedTo, is_deleted: false },
        attributes: ['id'],
      });
    } catch (error: any) {
      console.error('[createTask] Error validating employee:', error);
      throw new AppError(500, 'Failed to validate employee', 'EMPLOYEE_VALIDATION_FAILED');
    }

    if (!existingEmployee) {
      throw new AppError(
        400,
        'Invalid employee ID. Employee does not exist or is deleted',
        'INVALID_EMPLOYEE_ID'
      );
    }
  }

  // Validate user exists BEFORE any database operations (to avoid foreign key constraint error)
  let existingUser;
  try {
    existingUser = await user.findOne({
      where: {
        id: payload.createdBy,
        is_active: true,
      },
      attributes: ['id'],
    });

    console.log('[createTask] User validation result:', {
      userId: payload.createdBy,
      found: !!existingUser,
    });
  } catch (error: any) {
    console.error('[createTask] Error validating user:', {
      error: error.message,
      userId: payload.createdBy,
    });
    throw new AppError(500, 'Failed to validate user', 'USER_VALIDATION_FAILED');
  }

  if (!existingUser) {
    console.error('[createTask] User not found or inactive:', payload.createdBy);
    throw new AppError(
      400,
      'Invalid user ID. User does not exist or is inactive',
      'INVALID_USER_ID'
    );
  }

  // Create task directly without transaction (single INSERT doesn't need transaction - like notes API)
  const taskId = uuidv4();

  try {
    console.log('[createTask] Creating task without transaction, ID:', taskId);

    await ProjectTasks.createTask(
      {
        id: taskId,
        projectId: payload.projectId,
        title: payload.title,
        description: payload.description,
        statusId,
        priorityId,
        estimatedHr: payload.estimatedHr,
        actualHr: payload.actualHr,
        assignedTo: payload.assignedTo,
        createdBy: payload.createdBy,
        updatedBy: payload.createdBy,
      },
      null // No transaction needed for single INSERT (like notes API)
    );

    console.log('[createTask] Task created successfully, ID:', taskId);
    return {
      taskId,
      projectId: payload.projectId,
      message: 'Task created successfully',
    };
  } catch (error: any) {
    console.error('[createTask] Task creation failed:', {
      name: error?.name,
      message: error?.message,
      stack: error?.stack,
      original: error?.original?.message,
      code: error?.original?.code,
      constraint: error?.original?.constraint,
      detail: error?.original?.detail,
      sql: error?.sql,
    });

    // Map database errors to user-friendly messages (like notes API)
    if (error?.name === 'SequelizeForeignKeyConstraintError' || error?.original?.code === '23503') {
      const constraint = error?.original?.constraint || '';
      if (constraint.includes('project_id')) {
        throw new AppError(400, 'Invalid project ID', 'INVALID_PROJECT_ID');
      }
      if (constraint.includes('status_id')) {
        throw new AppError(400, 'Invalid status ID', 'INVALID_STATUS_ID');
      }
      if (constraint.includes('priority_id')) {
        throw new AppError(400, 'Invalid priority ID', 'INVALID_PRIORITY_ID');
      }
      if (constraint.includes('assigned_to')) {
        throw new AppError(400, 'Invalid employee ID', 'INVALID_EMPLOYEE_ID');
      }
      if (constraint.includes('created_by') || constraint.includes('updated_by')) {
        throw new AppError(400, 'Invalid user ID. User does not exist', 'INVALID_USER_ID');
      }
      throw new AppError(400, 'Invalid foreign key reference', 'INVALID_FOREIGN_KEY');
    }

    if (error?.code === '25P02' || error?.original?.code === '25P02') {
      // Transaction already aborted - this means a previous query failed
      throw new AppError(
        500,
        'Database transaction error. Please try again.',
        'TRANSACTION_ABORTED'
      );
    }

    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError(500, error.message || 'Task creation failed', 'TASK_CREATION_FAILED');
  }
};

export const getTasks = async (payload: { projectId: string; workspaceId: string }) => {
  try {
    // Validate payload
    if (!payload.projectId || payload.projectId.trim() === '') {
      throw new AppError(400, 'Project ID is required', 'MISSING_PROJECT_ID');
    }

    if (!payload.workspaceId || payload.workspaceId.trim() === '') {
      throw new AppError(400, 'Workspace ID is required', 'MISSING_WORKSPACE_ID');
    }

    console.log(
      '[getTasks] Fetching tasks for projectId:',
      payload.projectId,
      'workspaceId:',
      payload.workspaceId
    );

    const tasks = await ProjectTasks.findAll({
      projectId: payload.projectId,
      workspaceId: payload.workspaceId,
    });

    console.log('[getTasks] Successfully fetched', tasks?.length || 0, 'tasks');
    return tasks || [];
  } catch (error: any) {
    console.error('[getTasks] Error fetching tasks:', error.message, error);
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(500, error.message || 'Failed to fetch tasks', 'TASKS_FETCH_FAILED');
  }
};

export const getTaskById = async (payload: {
  id: string;
  projectId: string;
  workspaceId?: string;
}) => {
  try {
    const task = await ProjectTasks.findById(payload.id, payload.projectId, payload.workspaceId);

    if (!task) {
      throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND');
    }

    return task;
  } catch (error: any) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Error fetching task by ID:', error.message, error);
    throw new AppError(500, error.message || 'Failed to fetch task', 'TASK_FETCH_FAILED');
  }
};

export const updateTaskById = async (
  taskId: string,
  payload: UpdateTaskPayload & { projectId: string; workspaceId?: string }
) => {
  const transaction = await sequelize.transaction();
  try {
    const existingTask = await ProjectTasks.findById(
      taskId,
      payload.projectId,
      payload.workspaceId
    );
    if (!existingTask) {
      await transaction.rollback();
      throw new AppError(
        404,
        `Task with ID ${taskId} not found for project ${payload.projectId}. The task may have been deleted or does not exist.`,
        'TASK_NOT_FOUND'
      );
    }

    // Build update data
    const updateData: any = {
      title: payload.title,
      description: payload.description,
      estimatedHr: payload.estimatedHr,
      actualHr: payload.actualHr,
      assignedTo: payload.assignedTo,
      updatedBy: payload.updatedBy,
      projectId: payload.projectId,
    };

    // Resolve status ID if provided
    if (payload.status !== undefined || payload.statusId !== undefined) {
      updateData.statusId = await resolveStatusId(payload.status, payload.statusId);
    }

    // Resolve priority ID if provided
    if (payload.priority !== undefined || payload.priorityId !== undefined) {
      updateData.priorityId = await resolvePriorityId(payload.priority, payload.priorityId);
    }

    await ProjectTasks.updateTask(taskId, updateData, transaction);

    await transaction.commit();

    return {
      taskId,
      message: 'Task updated successfully',
    };
  } catch (error: any) {
    await transaction.rollback();
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Error updating task:', error.message, error);
    throw new AppError(500, error.message || 'Failed to update task', 'TASK_UPDATE_FAILED');
  }
};

export const deleteTaskById = async (
  taskId: string,
  payload: { projectId: string; deleted_by: string }
) => {
  try {
    const task = await ProjectTasks.findById(taskId, payload.projectId);
    if (!task) {
      throw new AppError(
        404,
        `Task with ID ${taskId} not found for project ${payload.projectId}. The task may have been deleted or does not exist.`,
        'TASK_NOT_FOUND'
      );
    }

    await ProjectTasks.softDeleteTask(taskId, payload.deleted_by, payload.projectId);

    return {
      taskId,
      message: 'Task deleted successfully',
    };
  } catch (error: any) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Error deleting task:', error.message, error);
    throw new AppError(500, error.message || 'Failed to delete task', 'TASK_DELETE_FAILED');
  }
};

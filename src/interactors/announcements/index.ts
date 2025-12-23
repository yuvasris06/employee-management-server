import { sequelize } from '@utils';
import { v4 as uuidv4 } from 'uuid';
import { AppError } from '@helpers';
import { Announcements, Employees } from '@services';
import { workspace_department } from '@models';

interface GetAnnouncementsPayload {
  offset?: number;
  limit?: number;
  search?: string;
  sort?: string;
  workspaceId: string;
}

interface CreateAnnouncementPayload {
  title: string;
  description?: string;
  scheduledDate?: string;
  targetType: 'all' | 'department' | 'employee';
  targetIds?: string[];
  attachments?: {
    documentUrl: string;
    fileName?: string;
    fileSize?: number;
    fileType?: string;
    metaData?: object;
  }[];
  createdBy: string;
  workspaceId: string;
}

interface UpdateAnnouncementPayload {
  title?: string;
  description?: string;
  scheduledDate?: string;
  targetType?: 'all' | 'department' | 'employee';
  targetIds?: string[];
  updatedBy: string;
  workspaceId: string;
}

const validateTargetIds = async (
  targetType: 'all' | 'department' | 'employee',
  targetIds: string[],
  workspaceId: string
) => {
  if (targetType === 'all') {
    // For 'all', targetIds should be empty
    if (targetIds && targetIds.length > 0) {
      throw new AppError(
        400,
        "targetIds must be empty when targetType is 'all'",
        'INVALID_TARGET_IDS'
      );
    }
    return;
  }

  if (!targetIds || targetIds.length === 0) {
    throw new AppError(
      400,
      `targetIds is required when targetType is '${targetType}'`,
      'TARGET_IDS_REQUIRED'
    );
  }

  if (targetType === 'department') {
    // Validate that all targetIds are valid department IDs in the workspace
    for (const deptId of targetIds) {
      try {
        const dept = await workspace_department.findOne({
          where: {
            id: deptId,
            workspace_id: workspaceId,
            is_deleted: false,
          },
        });
        if (!dept) {
          throw new AppError(
            404,
            `Department with ID ${deptId} does not exist in workspace`,
            'INVALID_DEPARTMENT_ID'
          );
        }
      } catch (error: any) {
        if (error instanceof AppError) {
          throw error;
        }
        throw new AppError(
          500,
          `Error validating department ${deptId}: ${error.message}`,
          'VALIDATION_ERROR'
        );
      }
    }
  } else if (targetType === 'employee') {
    // Validate that all targetIds are valid employee IDs in the workspace
    for (const empId of targetIds) {
      try {
        const employee = await Employees.findById(empId, workspaceId);
        if (!employee) {
          throw new AppError(
            404,
            `Employee with ID ${empId} does not exist in workspace`,
            'INVALID_EMPLOYEE_ID'
          );
        }
      } catch (error: any) {
        if (error instanceof AppError) {
          throw error;
        }
        throw new AppError(
          500,
          `Error validating employee ${empId}: ${error.message}`,
          'VALIDATION_ERROR'
        );
      }
    }
  }
};

const validateForeignKeys = async (payload: CreateAnnouncementPayload) => {
  const errors: string[] = [];

  // Validate workspace_id (required)
  if (!payload.workspaceId) {
    errors.push('workspaceId is required');
  } else {
    try {
      const { workspace } = await import('@models');
      const workspaceRecord = await workspace.findOne({
        where: { id: payload.workspaceId },
        attributes: ['id'],
      });
      if (!workspaceRecord) {
        errors.push(`workspaceId (${payload.workspaceId}) does not exist in workspaces`);
      }
    } catch (error: any) {
      errors.push(`Error validating workspaceId: ${error.message}`);
    }
  }

  // Validate createdBy (user) - required and must be valid UUID
  if (!payload.createdBy) {
    errors.push('createdBy is required');
  } else if (payload.createdBy.trim() === '') {
    errors.push('createdBy cannot be empty string');
  } else {
    try {
      const { user } = await import('@models');
      const userRecord = await user.findOne({
        where: { id: payload.createdBy },
        attributes: ['id'],
      });
      if (!userRecord) {
        errors.push(`createdBy (${payload.createdBy}) does not exist in auth.users`);
      }
    } catch (error: any) {
      errors.push(`Error validating createdBy: ${error.message}`);
    }
  }

  if (errors.length > 0) {
    throw new AppError(404, errors.join('; '), 'INVALID_FOREIGN_KEYS');
  }
};

const validateDuplicateAnnouncement = async (payload: CreateAnnouncementPayload) => {
  try {
    let scheduledDate: Date | undefined = undefined;

    // Parse and validate scheduledDate if provided
    if (payload.scheduledDate) {
      const parsedDate = new Date(payload.scheduledDate);
      // Check if date is valid
      if (isNaN(parsedDate.getTime())) {
        // Invalid date format - skip duplicate check for this date
        // (The schema validation will catch invalid dates anyway)
        console.warn(`Invalid scheduledDate format provided: ${payload.scheduledDate}`);
      } else {
        scheduledDate = parsedDate;
      }
    }

    const existingAnnouncement = await Announcements.findByTitleAndDate(
      payload.title,
      scheduledDate,
      payload.workspaceId
    );

    if (existingAnnouncement) {
      const dateMessage = scheduledDate
        ? `An announcement with title "${payload.title}" already exists on ${scheduledDate.toLocaleDateString()} in this workspace`
        : `An announcement with title "${payload.title}" already exists (no scheduled date) in this workspace`;
      throw new AppError(409, dateMessage, 'ANNOUNCEMENT_DUPLICATE');
    }
  } catch (error: any) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Error validating duplicate announcement:', {
      message: error?.message,
      stack: error?.stack,
      name: error?.name,
      original: error?.original?.message,
      fullError: error,
    });
    throw new AppError(
      500,
      `Error checking for duplicate announcement: ${error?.message || 'Unknown error'}`,
      'DUPLICATE_CHECK_FAILED'
    );
  }
};

const mapAnnouncementCreationError = (error: any): AppError => {
  if (error instanceof AppError) {
    return error;
  }

  // Check for nested errors (common in Sequelize)
  // Dig deep to find the original error
  let actualError = error;
  let depth = 0;
  while ((actualError?.parent || actualError?.original) && depth < 5) {
    actualError = actualError.parent || actualError.original;
    depth++;
  }

  const errorName = actualError?.name || error?.name || '';
  const errorMessage = actualError?.message || error?.message || '';
  const constraint = actualError?.constraint || error?.parent?.constraint;

  // Check for transaction aborted errors
  if (
    errorMessage.includes('current transaction is aborted') ||
    errorMessage.includes('transaction is aborted')
  ) {
    // Try to find the original error in the error chain that caused the abort
    // Look for the first error that's NOT a transaction abort error
    let rootError = error;
    let rootErrorMsg = errorMessage;
    for (let i = 0; i < 10; i++) {
      const parent = rootError?.parent || rootError?.original;
      if (!parent) break;
      const parentMsg = parent?.message || '';
      if (
        !parentMsg.includes('transaction is aborted') &&
        !parentMsg.includes('current transaction is aborted')
      ) {
        rootError = parent;
        rootErrorMsg = parentMsg;
        break;
      }
      rootError = parent;
    }

    return new AppError(
      400,
      `Transaction failed: ${rootErrorMsg || errorMessage}. Check server logs for full details.`,
      'ANNOUNCEMENT_TRANSACTION_ABORTED'
    );
  }

  if (errorName === 'SequelizeUniqueConstraintError') {
    return new AppError(409, 'Duplicate announcement detected', 'ANNOUNCEMENT_DUPLICATE');
  }

  if (errorName === 'SequelizeForeignKeyConstraintError') {
    const fkMessage = constraint
      ? `Invalid foreign key reference: ${constraint}`
      : 'Invalid foreign key reference';
    return new AppError(400, fkMessage, 'INVALID_FOREIGN_KEY');
  }

  if (errorName === 'SequelizeDatabaseError' || errorName === 'TableNotFoundError') {
    // Check for table doesn't exist errors
    if (
      errorMessage.includes('does not exist') ||
      errorMessage.includes('relation') ||
      errorMessage.includes('table does not exist') ||
      actualError?.code === '42P01'
    ) {
      return new AppError(
        500,
        'Announcements table does not exist. Please run the migration: prisma/migrations/20250115000000_create_announcements_tables/migration.sql',
        'TABLE_NOT_FOUND'
      );
    }
  }

  return new AppError(
    500,
    `Announcement creation failed: ${errorMessage}`,
    'ANNOUNCEMENT_CREATION_FAILED'
  );
};

export const createAnnouncement = async (payload: CreateAnnouncementPayload) => {
  // Note: Table existence check removed for performance optimization
  // If table doesn't exist, database will throw error which will be caught and handled by mapAnnouncementCreationError

  // Validate BEFORE starting transaction
  // This ensures any validation errors don't affect transaction state
  await validateTargetIds(payload.targetType, payload.targetIds || [], payload.workspaceId);
  await validateForeignKeys(payload);
  await validateDuplicateAnnouncement(payload);

  const transaction = await sequelize.transaction();

  try {
    const announcementId = uuidv4();

    // Step 1: Create Announcement
    // Wrap in try-catch to catch the FIRST error before transaction aborts
    try {
      await Announcements.createAnnouncement(
        {
          id: announcementId,
          workspaceId: payload.workspaceId,
          title: payload.title,
          description: payload.description,
          scheduledDate: payload.scheduledDate ? new Date(payload.scheduledDate) : undefined,
          targetType: payload.targetType,
          targetIds: payload.targetIds || [],
          createdBy: payload.createdBy,
          updatedBy: payload.createdBy,
        },
        transaction
      );
    } catch (createError: any) {
      // Log the FIRST error that causes transaction abort
      console.error('❌ FIRST ERROR - Announcement creation failed:', {
        message: createError.message,
        name: createError.name,
        original: createError.original?.message || createError.parent?.message,
        code: createError.original?.code || createError.parent?.code,
        sql: createError.sql || createError.original?.sql,
        table: createError.original?.table || createError.parent?.table,
        fullError: createError,
      });
      // Re-throw to trigger transaction rollback
      throw createError;
    }

    // Step 2: Create Attachments
    if (payload.attachments && payload.attachments.length > 0) {
      for (const attachment of payload.attachments) {
        try {
          await Announcements.createAnnouncementAttachment(
            {
              id: uuidv4(),
              announcementId,
              documentUrl: attachment.documentUrl,
              fileName: attachment.fileName,
              fileSize: attachment.fileSize,
              fileType: attachment.fileType,
              metaData: attachment.metaData,
              createdBy: payload.createdBy,
              updatedBy: payload.createdBy,
            },
            transaction
          );
        } catch (attachmentError: any) {
          console.error('❌ FIRST ERROR - Attachment creation failed:', {
            message: attachmentError.message,
            name: attachmentError.name,
            original: attachmentError.original?.message || attachmentError.parent?.message,
          });
          throw attachmentError;
        }
      }
    }

    await transaction.commit();
    return {
      announcementId,
      workspaceId: payload.workspaceId,
      message: 'Announcement created successfully',
    };
  } catch (error: any) {
    // Log the error with full details before rollback
    const originalErr = error?.original || error?.parent || error;
    console.error('❌ Transaction Error Details:', {
      errorMessage: error.message,
      errorName: error.name,
      originalMessage: originalErr?.message,
      originalName: originalErr?.name,
      originalCode: originalErr?.code,
      sql: error.sql || originalErr?.sql,
      table: originalErr?.table,
      constraint: originalErr?.constraint,
      parameters: error.parameters || originalErr?.parameters,
      stack: error.stack,
      fullError: JSON.stringify(error, Object.getOwnPropertyNames(error)),
    });

    // Always rollback on error
    try {
      await transaction.rollback();
      console.log('✅ Transaction rolled back successfully');
    } catch (rollbackError: any) {
      // Rollback failed - transaction may already be finished
      // Log error but don't throw as we're already in error handling
      console.error('⚠️ Error during transaction rollback:', rollbackError.message);
    }

    throw mapAnnouncementCreationError(error);
  }
};

/**
 * Retrieves a list of announcements with pagination and search capabilities.
 *
 * @param {GetAnnouncementsPayload} payload - Query parameters for fetching announcements.
 * @returns {Promise<{page: any[]; count: number; totalCount: number; ...}>} - Paginated list of announcements.
 */
export const getAnnouncements = async (payload: GetAnnouncementsPayload) => {
  try {
    const { offset = 0, limit = 10, search, sort, workspaceId } = payload;

    const result = await Announcements.findAll({
      search,
      offset,
      limit,
      sort,
      workspaceId,
    });

    const totalCount = result.totalCount;
    const announcements = result.AnnouncementResult || [];

    // Calculate pagination metadata
    const currentPage = Math.floor(offset / limit) + 1;
    const totalPages = Math.ceil(totalCount / limit);
    const previousPage = currentPage > 1 ? currentPage - 1 : null;
    const nextPage = currentPage < totalPages ? currentPage + 1 : null;

    return {
      page: announcements,
      count: announcements.length,
      limit,
      offset,
      totalPages,
      totalCount,
      previousPage,
      currentPage,
      nextPage,
      meta: {
        message: 'Announcements retrieved successfully',
      },
    };
  } catch (error: any) {
    console.error('Error fetching announcements:', error.message, error);
    throw new AppError(
      500,
      error.message || 'Failed to fetch announcements',
      'ANNOUNCEMENTS_FETCH_FAILED'
    );
  }
};

/**
 * Retrieves a single announcement by ID.
 *
 * @param {{id: string; workspaceId: string}} payload - The announcement ID and workspace ID.
 * @returns {Promise<any>} - The announcement data.
 */
export const getAnnouncementById = async (payload: { id: string; workspaceId: string }) => {
  try {
    const { id, workspaceId } = payload;
    const announcement = await Announcements.findById(id, workspaceId);

    if (!announcement) {
      throw new AppError(404, 'Announcement not found', 'ANNOUNCEMENT_NOT_FOUND');
    }

    return announcement;
  } catch (error: any) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Error fetching announcement by ID:', error.message, error);
    throw new AppError(
      500,
      error.message || 'Failed to fetch announcement',
      'ANNOUNCEMENT_FETCH_FAILED'
    );
  }
};

/**
 * Updates an existing announcement.
 *
 * @param {string} announcementId - The announcement ID.
 * @param {UpdateAnnouncementPayload} payload - Update data.
 * @returns {Promise<{announcementId: string; workspaceId: string; message: string}>} - Success message.
 */
export const updateAnnouncementById = async (
  announcementId: string,
  payload: UpdateAnnouncementPayload
) => {
  const transaction = await sequelize.transaction();
  try {
    // Verify announcement exists and belongs to workspace
    const existingAnnouncement = await Announcements.findById(announcementId, payload.workspaceId);
    if (!existingAnnouncement) {
      throw new AppError(404, 'Announcement not found', 'ANNOUNCEMENT_NOT_FOUND');
    }

    // Validate targetIds if targetType is provided
    if (payload.targetType && payload.targetIds !== undefined) {
      await validateTargetIds(payload.targetType, payload.targetIds, payload.workspaceId);
    }

    // Update announcement
    await Announcements.updateAnnouncement(
      announcementId,
      {
        title: payload.title,
        description: payload.description,
        scheduledDate: payload.scheduledDate ? new Date(payload.scheduledDate) : undefined,
        targetType: payload.targetType,
        targetIds: payload.targetIds,
        updatedBy: payload.updatedBy,
      },
      transaction
    );

    await transaction.commit();

    return {
      announcementId,
      workspaceId: payload.workspaceId,
      message: 'Announcement updated successfully',
    };
  } catch (error: any) {
    await transaction.rollback();
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Error updating announcement:', error.message, error);
    throw new AppError(
      500,
      error.message || 'Failed to update announcement',
      'ANNOUNCEMENT_UPDATE_FAILED'
    );
  }
};

interface DeleteAnnouncementPayload {
  workspaceId: string;
  deleted_by: string;
}

/**
 * Deletes an announcement (soft delete).
 *
 * @param {string} announcementId - The announcement ID.
 * @param {DeleteAnnouncementPayload} payload - Delete payload with workspaceId and deleted_by.
 * @returns {Promise<{announcementId: string; workspaceId: string; message: string}>} - Success message.
 */
export const deleteAnnouncementById = async (
  announcementId: string,
  payload: DeleteAnnouncementPayload
) => {
  try {
    const { workspaceId, deleted_by } = payload;

    // Verify announcement exists and belongs to workspace
    const announcement = await Announcements.findById(announcementId, workspaceId);
    if (!announcement) {
      throw new AppError(404, 'Announcement not found', 'ANNOUNCEMENT_NOT_FOUND');
    }

    // Soft delete
    await Announcements.softDeleteAnnouncement(announcementId, deleted_by);

    return {
      announcementId,
      workspaceId,
      message: 'Announcement deleted successfully',
    };
  } catch (error: any) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Error deleting announcement:', error.message, error);
    throw new AppError(
      500,
      error.message || 'Failed to delete announcement',
      'ANNOUNCEMENT_DELETE_FAILED'
    );
  }
};

/**
 * Retrieves announcements visible to a specific employee.
 *
 * @param {string} employeeId - The employee ID.
 * @param {string} workspaceId - The workspace ID.
 * @param {GetAnnouncementsPayload} options - Additional query options.
 * @returns {Promise<{page: any[]; count: number; totalCount: number; ...}>} - Paginated list of visible announcements.
 */
export const getAnnouncementsForEmployee = async (
  employeeId: string,
  workspaceId: string,
  options: Omit<GetAnnouncementsPayload, 'workspaceId'> = {}
) => {
  try {
    // Get employee's department from work details
    const employee = await Employees.findById(employeeId, workspaceId);
    if (!employee) {
      throw new AppError(404, 'Employee not found', 'EMPLOYEE_NOT_FOUND');
    }

    // Extract department ID from employee work details
    let departmentId: string | null = null;
    if (employee.employee_work_details && Array.isArray(employee.employee_work_details)) {
      const workDetail = employee.employee_work_details[0];
      if (workDetail && workDetail.department) {
        // Get department ID from workspace_departments
        const dept = await workspace_department.findOne({
          where: {
            workspace_id: workspaceId,
            department_id: workDetail.department,
            is_deleted: false,
          },
        });
        if (dept) {
          departmentId = dept.id;
        }
      }
    }

    const { offset = 0, limit = 10, search, sort } = options;

    const result = await Announcements.findAnnouncementsForEmployee(
      employeeId,
      departmentId,
      workspaceId,
      {
        search,
        offset,
        limit,
        sort,
      }
    );

    const totalCount = result.totalCount;
    const announcements = result.AnnouncementResult || [];

    // Calculate pagination metadata
    const currentPage = Math.floor(offset / limit) + 1;
    const totalPages = Math.ceil(totalCount / limit);
    const previousPage = currentPage > 1 ? currentPage - 1 : null;
    const nextPage = currentPage < totalPages ? currentPage + 1 : null;

    return {
      page: announcements,
      count: announcements.length,
      limit,
      offset,
      totalPages,
      totalCount,
      previousPage,
      currentPage,
      nextPage,
      meta: {
        message: 'Announcements retrieved successfully',
      },
    };
  } catch (error: any) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Error fetching announcements for employee:', error.message, error);
    throw new AppError(
      500,
      error.message || 'Failed to fetch announcements',
      'ANNOUNCEMENTS_FETCH_FAILED'
    );
  }
};

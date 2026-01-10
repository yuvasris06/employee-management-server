import { sequelize } from '@utils';
import { v4 as uuidv4 } from 'uuid';
import { AppError } from '@helpers';
import { Projects } from '@services';
import {
  master_currency,
  master_project_status,
  master_project_priority,
  project_team_member,
  project_team_head,
  project_manager,
  employee_information,
  user,
} from '@models';
import { Op } from 'sequelize';

interface GetProjectsPayload {
  offset?: number;
  limit?: number;
  search?: string;
  sort?: string;
  filter?: {
    status?: string[];
    priority?: string[];
  };
  workspaceId: string;
}

interface CreateProjectPayload {
  projectName: string;
  clientName?: string;
  projectValue?: number;
  priceTypeId?: number; // Currency ID from master_currencies (new format)
  priceType?: string; // Deprecated: Currency name/type (old format)
  startDate?: string;
  endDate?: string;
  deadline?: string;
  statusId?: number; // Status ID from master_project_statuses (new format)
  status?: string; // Deprecated: Status string (old format: 'on-going', 'completed', 'on-hold', 'yet-to-start')
  priorityId?: number; // Priority ID from master_project_priorities (new format)
  priority?: string; // Deprecated: Priority string (old format: 'high', 'medium', 'low')
  description?: string;
  completion?: number;
  teamHeadIds?: string[]; // Employee IDs for team heads
  teamMemberIds?: string[]; // Employee IDs for team members
  projectManagerIds?: string[]; // Employee IDs for project managers
  createdBy?: string; // Optional: User ID who created the project
  workspaceId: string;
}

interface UpdateProjectPayload {
  projectName?: string;
  clientName?: string;
  projectValue?: number;
  // New format (preferred)
  priceTypeId?: number; // Currency ID from master_currencies
  statusId?: number; // Status ID from master_project_statuses
  priorityId?: number; // Priority ID from master_project_priorities
  // Old format (for backward compatibility)
  priceType?: string; // Deprecated: Currency name/type
  status?: string; // Deprecated: Status string
  priority?: string; // Deprecated: Priority string
  startDate?: string;
  endDate?: string;
  deadline?: string;
  description?: string;
  completion?: number;
  teamHeadIds?: string[];
  teamMemberIds?: string[];
  projectManagerIds?: string[];
  updatedBy?: string;
  workspaceId: string;
}

const validateDuplicateProject = async (
  projectName: string,
  workspaceId: string,
  excludeProjectId?: string
) => {
  try {
    const existingProject = await Projects.findByProjectName(
      projectName,
      workspaceId,
      excludeProjectId
    );

    if (existingProject) {
      throw new AppError(
        409,
        `A project with name "${projectName}" already exists in this workspace`,
        'PROJECT_DUPLICATE'
      );
    }
  } catch (error: any) {
    if (error instanceof AppError) {
      throw error;
    }
    // Logger.error(request, 'Error validating duplicate project', error);
    throw new AppError(
      500,
      `Error checking for duplicate project: ${error?.message || 'Unknown error'}`,
      'DUPLICATE_CHECK_FAILED'
    );
  }
};

// Validate master currency exists and is active
const validateCurrency = async (currencyId: number): Promise<void> => {
  if (currencyId === undefined || currencyId === null || typeof currencyId !== 'number') {
    throw new AppError(
      400,
      `Currency ID is required and must be a number. Got: ${currencyId}`,
      'INVALID_CURRENCY'
    );
  }

  const currency = await master_currency.findOne({
    where: { id: currencyId, is_active: true },
  });

  if (!currency) {
    throw new AppError(400, `Invalid or inactive currency ID: ${currencyId}`, 'INVALID_CURRENCY');
  }
};

// Validate project status exists and is active
const validateProjectStatus = async (statusId: number): Promise<void> => {
  if (statusId === undefined || statusId === null || typeof statusId !== 'number') {
    throw new AppError(
      400,
      `Status ID is required and must be a number. Got: ${statusId}`,
      'INVALID_STATUS'
    );
  }

  const status = await master_project_status.findOne({
    where: { id: statusId, is_active: true },
  });

  if (!status) {
    throw new AppError(400, `Invalid or inactive status ID: ${statusId}`, 'INVALID_STATUS');
  }
};

// Validate project priority exists and is active
const validateProjectPriority = async (priorityId: number): Promise<void> => {
  if (priorityId === undefined || priorityId === null || typeof priorityId !== 'number') {
    throw new AppError(
      400,
      `Priority ID is required and must be a number. Got: ${priorityId}`,
      'INVALID_PRIORITY'
    );
  }

  const priority = await master_project_priority.findOne({
    where: { id: priorityId, is_active: true },
  });

  if (!priority) {
    throw new AppError(400, `Invalid or inactive priority ID: ${priorityId}`, 'INVALID_PRIORITY');
  }
};

// Validate employee IDs exist and belong to the workspace
const validateEmployeeIds = async (employeeIds: string[], workspaceId: string): Promise<void> => {
  if (!employeeIds || employeeIds.length === 0) {
    return;
  }

  // Remove duplicates and filter out empty/null values
  const uniqueEmployeeIds = [...new Set(employeeIds)].filter(
    id => id && typeof id === 'string' && id.trim().length > 0
  );

  if (uniqueEmployeeIds.length === 0) {
    return;
  }

  // Use Op.in for better compatibility
  const employees = await employee_information.findAll({
    where: {
      id: {
        [Op.in]: uniqueEmployeeIds,
      },
      workspace_id: workspaceId,
      is_deleted: false,
    },
    attributes: ['id', 'name', 'email'],
    raw: false,
  });

  // Convert to plain objects and extract IDs
  const foundIds = employees.map(emp => {
    const empData = emp.toJSON ? emp.toJSON() : emp;
    return String(empData.id).toLowerCase();
  });

  // Normalize input IDs for comparison
  const normalizedInputIds = uniqueEmployeeIds.map(id => String(id).toLowerCase());
  const missingIds = normalizedInputIds.filter(id => !foundIds.includes(id));

  // Also check which of the provided IDs are actually valid/invalid (using original IDs)
  const providedValidIds = uniqueEmployeeIds.filter(id =>
    foundIds.includes(String(id).toLowerCase())
  );
  const providedInvalidIds = uniqueEmployeeIds.filter(
    id => !foundIds.includes(String(id).toLowerCase())
  );

  if (missingIds.length > 0) {
    // Get a sample of valid employee IDs for this workspace to help the user
    try {
      const sampleEmployees = await employee_information.findAll({
        where: {
          workspace_id: workspaceId,
          is_deleted: false,
        },
        attributes: ['id', 'name', 'email'],
        limit: 10,
        order: [['created_at', 'DESC']],
        raw: false,
      });

      let errorMessage = `Invalid employee IDs: ${providedInvalidIds.join(', ')}. `;

      if (providedValidIds.length > 0) {
        errorMessage += `Valid IDs from your request: ${providedValidIds.join(', ')}. `;
      }

      errorMessage += `These invalid employees do not exist in this workspace or have been deleted.`;

      if (sampleEmployees && sampleEmployees.length > 0) {
        const validSamples = sampleEmployees
          .map(emp => {
            const empData = emp.toJSON ? emp.toJSON() : emp;
            return {
              id: empData.id,
              name: empData.name || 'Unknown',
            };
          })
          .filter(emp => emp.id);

        if (validSamples.length > 0) {
          const sampleIds = validSamples.map(emp => emp.id).join(', ');
          const sampleNames = validSamples.map(emp => `${emp.name} (${emp.id})`).join(', ');
          errorMessage += ` Sample valid employee IDs for this workspace: ${sampleIds}. Sample employees: ${sampleNames}.`;
        } else {
          errorMessage += ` No valid employees found in this workspace. Please create employees first using the Employees API.`;
        }
      } else {
        errorMessage += ` No employees found in this workspace. Please create employees first using POST /api/v1/employees/create or GET /api/v1/employees/list to see existing employees.`;
      }

      throw new AppError(400, errorMessage, 'INVALID_EMPLOYEE_IDS');
    } catch (error: any) {
      // If there's an error getting sample employees, just throw the basic error
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError(
        400,
        `Invalid employee IDs: ${providedInvalidIds.join(', ')}. These employees do not exist in this workspace or have been deleted. Please use GET /api/v1/employees/list to get valid employee IDs.`,
        'INVALID_EMPLOYEE_IDS'
      );
    }
  }
};

// Map old string values to master table IDs
const mapOldStatusToId = (status: string): number => {
  const normalizedStatus = status.toLowerCase().replace(/[_-]/g, '-');
  const statusMap: Record<string, number> = {
    'yet-to-start': 1,
    yet_to_start: 1,
    yettostart: 1,
    'on-going': 2,
    on_going: 2,
    ongoing: 2,
    'in-progress': 2,
    in_progress: 2,
    inprogress: 2,
    'on-hold': 3,
    on_hold: 3,
    onhold: 3,
    paused: 3,
    completed: 4,
    done: 4,
    finished: 4,
  };
  return statusMap[normalizedStatus] || statusMap[normalizedStatus.replace(/-/g, '')] || 1; // Default to 'Yet to Start'
};

const mapOldPriorityToId = (priority: string): number => {
  const priorityMap: Record<string, number> = {
    low: 1,
    medium: 2,
    high: 3,
  };
  return priorityMap[priority.toLowerCase()] || 2; // Default to 'Medium'
};

// Map old priceType string to currency ID (defaults to first currency if not found)
const mapOldPriceTypeToId = async (priceType: string): Promise<number> => {
  const normalizedPriceType = priceType.toLowerCase().trim();

  // Handle special cases: "hourly" and "fixed" are pricing models, not currencies
  // Also handle currency symbols like "$", "€", "₹", etc.
  if (
    normalizedPriceType === 'hourly' ||
    normalizedPriceType === 'fixed' ||
    normalizedPriceType === '$' ||
    normalizedPriceType === 'usd'
  ) {
    // Default to USD (ID 1) for pricing models and USD symbol
    const defaultCurrency = await master_currency.findOne({
      where: {
        name: 'USD', // Prefer USD for hourly/fixed pricing
        is_active: true,
      },
      attributes: ['id'],
    });
    if (defaultCurrency) {
      const currencyData = defaultCurrency.toJSON ? defaultCurrency.toJSON() : defaultCurrency;
      const currencyId = Number(currencyData.id);
      if (!isNaN(currencyId) && currencyId > 0) {
        return currencyId;
      }
    }
    return 1; // Fallback to ID 1
  }

  // Try to find currency by name (case-insensitive, exact or partial match)
  // This handles: "USD", "EUR", "INR", "usd", "dollar", etc.
  const currency = await master_currency.findOne({
    where: {
      name: { [Op.iLike]: `%${normalizedPriceType}%` },
      is_active: true,
    },
    attributes: ['id'],
  });

  if (currency) {
    // Handle Sequelize instance - convert to JSON if needed
    const currencyData = currency.toJSON ? currency.toJSON() : currency;
    const currencyId = Number(currencyData.id);
    if (!isNaN(currencyId) && currencyId > 0) {
      return currencyId;
    }
  }

  // Default to first active currency (usually USD - ID 1)
  const defaultCurrency = await master_currency.findOne({
    where: { is_active: true },
    order: [['id', 'ASC']],
    attributes: ['id'],
  });

  if (defaultCurrency) {
    // Handle Sequelize instance - convert to JSON if needed
    const currencyData = defaultCurrency.toJSON ? defaultCurrency.toJSON() : defaultCurrency;
    const defaultId = Number(currencyData.id);
    if (!isNaN(defaultId) && defaultId > 0) {
      return defaultId;
    }
  }

  // Ultimate fallback: return 1 (assuming USD is ID 1)
  // Logger.warn(request, `[mapOldPriceTypeToId] Could not find currency for "${priceType}", defaulting to ID 1`);
  return 1;
};

// Normalize payload: convert old format to new format
const normalizeCreateProjectPayload = async (
  payload: CreateProjectPayload
): Promise<CreateProjectPayload> => {
  const normalized: CreateProjectPayload = { ...payload };

  // Map status
  if (!normalized.statusId && normalized.status) {
    normalized.statusId = mapOldStatusToId(normalized.status);
  } else if (!normalized.statusId) {
    throw new AppError(400, 'Either statusId or status must be provided', 'MISSING_STATUS');
  }

  // Map priority
  if (!normalized.priorityId && normalized.priority) {
    normalized.priorityId = mapOldPriorityToId(normalized.priority);
  } else if (!normalized.priorityId) {
    throw new AppError(400, 'Either priorityId or priority must be provided', 'MISSING_PRIORITY');
  }

  // Map priceType
  if (!normalized.priceTypeId && normalized.priceType) {
    try {
      const mappedId = await mapOldPriceTypeToId(normalized.priceType);
      if (
        mappedId === undefined ||
        mappedId === null ||
        typeof mappedId !== 'number' ||
        isNaN(mappedId)
      ) {
        throw new AppError(
          400,
          `Failed to map priceType "${normalized.priceType}" to a valid currency ID. Got: ${mappedId}`,
          'PRICE_TYPE_MAPPING_FAILED'
        );
      }
      normalized.priceTypeId = mappedId;
    } catch (error: any) {
      if (error instanceof AppError) {
        throw error;
      }
      // Logger.error(request, '[normalizeCreateProjectPayload] Error mapping priceType', error);
      throw new AppError(
        400,
        `Failed to map priceType "${normalized.priceType}" to currency ID: ${error.message}`,
        'PRICE_TYPE_MAPPING_FAILED'
      );
    }
  } else if (!normalized.priceTypeId) {
    throw new AppError(
      400,
      'Either priceTypeId or priceType must be provided',
      'MISSING_PRICE_TYPE'
    );
  }

  // Remove old format fields
  delete normalized.status;
  delete normalized.priority;
  delete normalized.priceType;

  // Ensure all IDs are valid numbers before returning
  if (
    normalized.priceTypeId === undefined ||
    normalized.priceTypeId === null ||
    typeof normalized.priceTypeId !== 'number'
  ) {
    throw new AppError(
      400,
      `Invalid priceTypeId: ${normalized.priceTypeId}. Must be a number.`,
      'INVALID_PRICE_TYPE_ID'
    );
  }
  if (
    normalized.statusId === undefined ||
    normalized.statusId === null ||
    typeof normalized.statusId !== 'number'
  ) {
    throw new AppError(
      400,
      `Invalid statusId: ${normalized.statusId}. Must be a number.`,
      'INVALID_STATUS_ID'
    );
  }
  if (
    normalized.priorityId === undefined ||
    normalized.priorityId === null ||
    typeof normalized.priorityId !== 'number'
  ) {
    throw new AppError(
      400,
      `Invalid priorityId: ${normalized.priorityId}. Must be a number.`,
      'INVALID_PRIORITY_ID'
    );
  }

  return normalized;
};

// Normalize update payload: convert old format to new format (all fields optional for updates)
const normalizeUpdateProjectPayload = async (
  payload: UpdateProjectPayload
): Promise<UpdateProjectPayload> => {
  const normalized: UpdateProjectPayload = { ...payload };

  // Map status (only if provided)
  if (normalized.status && !normalized.statusId) {
    normalized.statusId = mapOldStatusToId(normalized.status);
  }

  // Map priority (only if provided)
  if (normalized.priority && !normalized.priorityId) {
    normalized.priorityId = mapOldPriorityToId(normalized.priority);
  }

  // Map priceType (only if provided)
  if (normalized.priceType && !normalized.priceTypeId) {
    normalized.priceTypeId = await mapOldPriceTypeToId(normalized.priceType);
  }

  // Remove old format fields
  delete normalized.status;
  delete normalized.priority;
  delete normalized.priceType;

  return normalized;
};

const mapProjectCreationError = (error: any): AppError => {
  if (error instanceof AppError) {
    return error;
  }

  const errorName = error?.name ?? '';

  if (errorName === 'SequelizeUniqueConstraintError') {
    return new AppError(409, 'Duplicate project detected', 'PROJECT_DUPLICATE');
  }

  if (errorName === 'SequelizeForeignKeyConstraintError') {
    return new AppError(400, 'Invalid foreign key reference', 'INVALID_FOREIGN_KEY');
  }

  if (errorName === 'SequelizeValidationError') {
    const validationMessage =
      error?.errors?.map((err: any) => err.message).join(', ') || 'Validation failed';
    return new AppError(400, validationMessage, 'VALIDATION_ERROR');
  }

  return new AppError(500, error?.message || 'Project creation failed', 'PROJECT_CREATION_FAILED');
};

// Validate user exists (for created_by field)
const validateUser = async (userId: string | undefined): Promise<void> => {
  if (!userId) {
    return; // Optional field, skip validation if not provided
  }

  const userRecord = await user.findOne({
    where: {
      id: userId,
      is_active: true,
    },
    attributes: ['id'],
  });

  if (!userRecord) {
    throw new AppError(
      400,
      `Invalid user ID for created_by: ${userId}. This user does not exist or is inactive.`,
      'INVALID_USER_ID'
    );
  }
};

export const createProject = async (payload: CreateProjectPayload) => {
  // Normalize payload: convert old format to new format if needed
  const normalizedPayload = await normalizeCreateProjectPayload(payload);

  // Validate duplicate project name BEFORE starting transaction
  await validateDuplicateProject(normalizedPayload.projectName, normalizedPayload.workspaceId);

  // Validate master tables BEFORE starting transaction
  await validateCurrency(normalizedPayload.priceTypeId!);
  await validateProjectStatus(normalizedPayload.statusId!);
  await validateProjectPriority(normalizedPayload.priorityId!);

  // Validate user exists (for created_by) BEFORE starting transaction
  await validateUser(normalizedPayload.createdBy);

  // Validate employee IDs (skip if empty arrays)
  const allEmployeeIds = [
    ...(normalizedPayload.teamHeadIds || []),
    ...(normalizedPayload.teamMemberIds || []),
    ...(normalizedPayload.projectManagerIds || []),
  ];

  // Remove any empty/null/undefined values
  const validEmployeeIds = allEmployeeIds.filter(
    id => id && typeof id === 'string' && id.trim().length > 0
  );

  if (validEmployeeIds.length > 0) {
    await validateEmployeeIds(validEmployeeIds, normalizedPayload.workspaceId);
  }

  const transaction = await sequelize.transaction();

  try {
    const projectId = uuidv4();
    const now = new Date();

    // 1. Create the project with master table IDs
    // Logger.debug(request, '[Project Create] Step 1: Creating project...', { projectId, projectName: normalizedPayload.projectName });
    await Projects.createProject(
      {
        id: projectId,
        workspaceId: normalizedPayload.workspaceId,
        projectName: normalizedPayload.projectName,
        clientName: normalizedPayload.clientName,
        projectValue: normalizedPayload.projectValue,
        priceTypeId: normalizedPayload.priceTypeId!,
        startDate: normalizedPayload.startDate ? new Date(normalizedPayload.startDate) : undefined,
        endDate: normalizedPayload.endDate ? new Date(normalizedPayload.endDate) : undefined,
        deadline: normalizedPayload.deadline ? new Date(normalizedPayload.deadline) : undefined,
        statusId: normalizedPayload.statusId!,
        priorityId: normalizedPayload.priorityId!,
        description: normalizedPayload.description,
        completion: normalizedPayload.completion || 0,
        createdBy: normalizedPayload.createdBy || undefined, // Only set if provided
        updatedBy: normalizedPayload.createdBy || undefined, // Only set if provided
      },
      transaction
    );
    // Logger.debug(request, '[Project Create] Step 1: Project created successfully');

    // 2. Create team members in junction table
    if (normalizedPayload.teamMemberIds && normalizedPayload.teamMemberIds.length > 0) {
      // Logger.debug(request, '[Project Create] Step 2: Creating team members...', { count: normalizedPayload.teamMemberIds.length });
      const uniqueTeamMemberIds = [...new Set(normalizedPayload.teamMemberIds)]; // Remove duplicates
      for (const employeeId of uniqueTeamMemberIds) {
        try {
          await project_team_member.create(
            {
              id: uuidv4(),
              project_id: projectId,
              employee_id: employeeId,
              is_active: true,
              is_deleted: false,
              created_by: normalizedPayload.createdBy || undefined, // Only set if provided
              created_at: now,
              updated_by: normalizedPayload.createdBy || undefined, // Only set if provided
              updated_at: now,
            },
            { transaction }
          );
        } catch (createError: any) {
          // If it's a unique constraint error, skip (duplicate)
          if (createError.name === 'SequelizeUniqueConstraintError') {
            // Logger.debug(request, `[Project Create] Team member ${employeeId} already exists, skipping...`);
            continue;
          }
          // Re-throw other errors
          throw createError;
        }
      }
      // Logger.debug(request, '[Project Create] Step 2: Team members created successfully');
    }

    // 3. Create team heads in junction table
    if (normalizedPayload.teamHeadIds && normalizedPayload.teamHeadIds.length > 0) {
      // Logger.debug(request, '[Project Create] Step 3: Creating team heads...', { count: normalizedPayload.teamHeadIds.length });
      const uniqueTeamHeadIds = [...new Set(normalizedPayload.teamHeadIds)]; // Remove duplicates
      for (const employeeId of uniqueTeamHeadIds) {
        try {
          await project_team_head.create(
            {
              id: uuidv4(),
              project_id: projectId,
              employee_id: employeeId,
              is_active: true,
              is_deleted: false,
              created_by: normalizedPayload.createdBy || undefined, // Only set if provided
              created_at: now,
              updated_by: normalizedPayload.createdBy || undefined, // Only set if provided
              updated_at: now,
            },
            { transaction }
          );
        } catch (createError: any) {
          // If it's a unique constraint error, skip (duplicate)
          if (createError.name === 'SequelizeUniqueConstraintError') {
            // Logger.debug(request, `[Project Create] Team head ${employeeId} already exists, skipping...`);
            continue;
          }
          // Re-throw other errors
          throw createError;
        }
      }
      // Logger.debug(request, '[Project Create] Step 3: Team heads created successfully');
    }

    // 4. Create project managers in junction table
    // Deactivate existing managers if any, then create new ones
    if (normalizedPayload.projectManagerIds && normalizedPayload.projectManagerIds.length > 0) {
      // Logger.debug(request, '[Project Create] Step 4: Creating project managers...', { count: normalizedPayload.projectManagerIds.length });

      // Deactivate any existing active managers for this project
      await project_manager.update(
        {
          is_active: false,
          updated_by: normalizedPayload.createdBy || undefined, // Only set if provided
          updated_at: now,
        },
        {
          where: {
            project_id: projectId,
            is_active: true,
            is_deleted: false,
          },
          transaction,
        }
      );

      // Create new project managers
      const uniqueManagerIds = [...new Set(normalizedPayload.projectManagerIds)]; // Remove duplicates
      for (const employeeId of uniqueManagerIds) {
        try {
          await project_manager.create(
            {
              id: uuidv4(),
              project_id: projectId,
              employee_id: employeeId,
              is_active: true,
              is_deleted: false,
              created_by: normalizedPayload.createdBy || undefined, // Only set if provided
              created_at: now,
              updated_by: normalizedPayload.createdBy || undefined, // Only set if provided
              updated_at: now,
            },
            { transaction }
          );
        } catch (createError: any) {
          // If it's a unique constraint error, reactivate the existing record
          if (createError.name === 'SequelizeUniqueConstraintError') {
            // Logger.debug(request, `[Project Create] Project manager ${employeeId} already exists, reactivating...`);
            await project_manager.update(
              {
                is_active: true,
                updated_by: normalizedPayload.createdBy || undefined, // Only set if provided
                updated_at: now,
              },
              {
                where: {
                  project_id: projectId,
                  employee_id: employeeId,
                  is_deleted: false,
                },
                transaction,
              }
            );
            continue;
          }
          // Re-throw other errors
          throw createError;
        }
      }
      // Logger.debug(request, '[Project Create] Step 4: Project managers created successfully');
    }

    // Commit transaction BEFORE fetching related data (which doesn't need transaction)
    // Logger.debug(request, '[Project Create] Committing transaction...');
    await transaction.commit();
    // Logger.debug(request, '[Project Create] Transaction committed successfully');

    // 5. Fetch the created project with all related data (outside transaction)
    // Logger.debug(request, '[Project Create] Step 5: Fetching project with relations...');
    const createdProject = await Projects.findByIdWithRelations(
      projectId,
      normalizedPayload.workspaceId
    );

    return {
      projectId,
      workspaceId: normalizedPayload.workspaceId,
      message: 'Project created successfully',
      project: createdProject,
    };
  } catch (error: any) {
    // Logger.error(request, '[Project Create] Error occurred', error);

    // Rollback transaction immediately on any error
    try {
      // Logger.debug(request, '[Project Create] Rolling back transaction...');
      await transaction.rollback();
      // Logger.debug(request, '[Project Create] Transaction rolled back successfully');
    } catch (rollbackError: any) {
      // Transaction might already be rolled back or finished, that's okay
      // Logger.debug(request, '[Project Create] Transaction rollback result:', rollbackError.message || 'Already rolled back');
      // Continue to throw the original error even if rollback fails
    }

    throw mapProjectCreationError(error);
  }
};

export const getProjects = async (payload: GetProjectsPayload) => {
  try {
    const { offset = 0, limit = 10, search, sort, filter, workspaceId } = payload;

    // Log filter received (for debugging - use Logger in production with request context)
    // Logger.debug(request, `Filter received: ${JSON.stringify(filter)}`);

    const result = await Projects.findAll({
      search,
      offset,
      limit,
      sort,
      filter,
      workspaceId,
    });

    const totalCount = result.totalCount;
    const projects = result.ProjectResult || [];

    const currentPage = Math.floor(offset / limit) + 1;
    const totalPages = Math.ceil(totalCount / limit);
    const previousPage = currentPage > 1 ? currentPage - 1 : null;
    const nextPage = currentPage < totalPages ? currentPage + 1 : null;

    return {
      page: projects,
      count: projects.length,
      limit,
      offset,
      totalPages,
      totalCount,
      previousPage,
      currentPage,
      nextPage,
      meta: {
        message: 'Projects retrieved successfully',
      },
    };
  } catch (error: any) {
    // Logger.error(request, 'Error fetching projects', error);
    throw new AppError(500, error.message || 'Failed to fetch projects', 'PROJECTS_FETCH_FAILED');
  }
};

export const getProjectById = async (payload: { id: string; workspaceId: string }) => {
  try {
    const { id, workspaceId } = payload;
    // Use findByIdWithRelations to get all related data (currency, status, priority, teams)
    const project = await Projects.findByIdWithRelations(id, workspaceId);

    if (!project) {
      throw new AppError(404, 'Project not found', 'PROJECT_NOT_FOUND');
    }

    return project;
  } catch (error: any) {
    if (error instanceof AppError) {
      throw error;
    }
    // Logger.error(request, 'Error fetching project by ID', error);
    throw new AppError(500, error.message || 'Failed to fetch project', 'PROJECT_FETCH_FAILED');
  }
};

export const updateProjectById = async (projectId: string, payload: UpdateProjectPayload) => {
  // Normalize payload: convert old format to new format if needed
  const normalizedPayload = await normalizeUpdateProjectPayload(payload);

  // Validate project exists BEFORE starting transaction
  const existingProject = await Projects.findById(projectId, normalizedPayload.workspaceId);
  if (!existingProject) {
    throw new AppError(404, 'Project not found', 'PROJECT_NOT_FOUND');
  }

  // Check for duplicate project name if project name is being updated
  if (
    normalizedPayload.projectName &&
    normalizedPayload.projectName !== existingProject.project_name
  ) {
    await validateDuplicateProject(
      normalizedPayload.projectName,
      normalizedPayload.workspaceId,
      projectId
    );
  }

  // Validate master tables if IDs are being updated (BEFORE starting transaction)
  if (normalizedPayload.priceTypeId !== undefined) {
    await validateCurrency(normalizedPayload.priceTypeId);
  }
  if (normalizedPayload.statusId !== undefined) {
    await validateProjectStatus(normalizedPayload.statusId);
  }
  if (normalizedPayload.priorityId !== undefined) {
    await validateProjectPriority(normalizedPayload.priorityId);
  }

  // Validate employee IDs if team arrays are provided (BEFORE starting transaction)
  const allEmployeeIds = [
    ...(normalizedPayload.teamHeadIds || []),
    ...(normalizedPayload.teamMemberIds || []),
    ...(normalizedPayload.projectManagerIds || []),
  ];

  const validEmployeeIds = allEmployeeIds.filter(
    id => id && typeof id === 'string' && id.trim().length > 0
  );

  if (validEmployeeIds.length > 0) {
    await validateEmployeeIds(validEmployeeIds, normalizedPayload.workspaceId);
  }

  const transaction = await sequelize.transaction();

  try {
    const now = new Date();
    // Use updatedBy if provided, otherwise use existing project's updated_by or null
    const updatedBy = normalizedPayload.updatedBy || existingProject.updated_by || null;

    // Logger.debug(request, '[Project Update] Starting update...', { projectId, updatedFields: Object.keys(normalizedPayload).filter(k => normalizedPayload[k as keyof UpdateProjectPayload] !== undefined) });

    // 1. Update the project with master table IDs (only include fields that are provided)
    const projectUpdateData: any = {};
    if (normalizedPayload.projectName !== undefined)
      projectUpdateData.projectName = normalizedPayload.projectName;
    if (normalizedPayload.clientName !== undefined)
      projectUpdateData.clientName = normalizedPayload.clientName;
    if (normalizedPayload.projectValue !== undefined)
      projectUpdateData.projectValue = normalizedPayload.projectValue;
    if (normalizedPayload.priceTypeId !== undefined)
      projectUpdateData.priceTypeId = normalizedPayload.priceTypeId;
    if (normalizedPayload.statusId !== undefined)
      projectUpdateData.statusId = normalizedPayload.statusId;
    if (normalizedPayload.priorityId !== undefined)
      projectUpdateData.priorityId = normalizedPayload.priorityId;
    if (normalizedPayload.startDate !== undefined)
      projectUpdateData.startDate = new Date(normalizedPayload.startDate);
    if (normalizedPayload.endDate !== undefined)
      projectUpdateData.endDate = new Date(normalizedPayload.endDate);
    if (normalizedPayload.deadline !== undefined)
      projectUpdateData.deadline = new Date(normalizedPayload.deadline);
    if (normalizedPayload.description !== undefined)
      projectUpdateData.description = normalizedPayload.description;
    if (normalizedPayload.completion !== undefined)
      projectUpdateData.completion = normalizedPayload.completion;
    projectUpdateData.updatedBy = updatedBy; // Always set updatedBy

    // Always update the project (at minimum, update updated_at timestamp)
    // If no fields provided, just update the timestamp
    if (Object.keys(projectUpdateData).length > 1) {
      // More than just updatedBy
      // Logger.debug(request, '[Project Update] Updating project fields...', Object.keys(projectUpdateData));
      await Projects.updateProject(projectId, projectUpdateData, transaction);
    } else {
      // Still update the timestamp even if no other fields changed
      // Logger.debug(request, '[Project Update] Updating only timestamp...');
      await Projects.updateProject(projectId, { updatedBy }, transaction);
    }

    // 2. Update team members in junction table (if provided)
    if (normalizedPayload.teamMemberIds !== undefined) {
      // Deactivate all existing team members
      await project_team_member.update(
        {
          is_active: false,
          updated_by: updatedBy,
          updated_at: now,
        },
        {
          where: {
            project_id: projectId,
            is_deleted: false,
          },
          transaction,
        }
      );

      // Create new team members (empty array means clear all)
      if (normalizedPayload.teamMemberIds.length > 0) {
        const uniqueTeamMemberIds = [...new Set(normalizedPayload.teamMemberIds)];
        for (const employeeId of uniqueTeamMemberIds) {
          try {
            await project_team_member.create(
              {
                id: uuidv4(),
                project_id: projectId,
                employee_id: employeeId,
                is_active: true,
                is_deleted: false,
                created_by: updatedBy,
                created_at: now,
                updated_by: updatedBy,
                updated_at: now,
              },
              { transaction }
            );
          } catch (createError: any) {
            if (createError.name === 'SequelizeUniqueConstraintError') {
              // Reactivate if exists
              await project_team_member.update(
                {
                  is_active: true,
                  updated_by: updatedBy,
                  updated_at: now,
                },
                {
                  where: {
                    project_id: projectId,
                    employee_id: employeeId,
                    is_deleted: false,
                  },
                  transaction,
                }
              );
            } else {
              throw createError;
            }
          }
        }
      }
    }

    // 3. Update team heads in junction table (if provided)
    if (normalizedPayload.teamHeadIds !== undefined) {
      // Logger.debug(request, '[Project Update] Updating team heads...', { count: normalizedPayload.teamHeadIds.length });
      // Deactivate all existing team heads
      await project_team_head.update(
        {
          is_active: false,
          updated_by: updatedBy,
          updated_at: now,
        },
        {
          where: {
            project_id: projectId,
            is_deleted: false,
          },
          transaction,
        }
      );

      // Create new team heads
      if (normalizedPayload.teamHeadIds.length > 0) {
        const uniqueTeamHeadIds = [...new Set(normalizedPayload.teamHeadIds)];
        for (const employeeId of uniqueTeamHeadIds) {
          try {
            await project_team_head.create(
              {
                id: uuidv4(),
                project_id: projectId,
                employee_id: employeeId,
                is_active: true,
                is_deleted: false,
                created_by: updatedBy,
                created_at: now,
                updated_by: updatedBy,
                updated_at: now,
              },
              { transaction }
            );
          } catch (createError: any) {
            if (createError.name === 'SequelizeUniqueConstraintError') {
              // Reactivate if exists
              await project_team_head.update(
                {
                  is_active: true,
                  updated_by: updatedBy,
                  updated_at: now,
                },
                {
                  where: {
                    project_id: projectId,
                    employee_id: employeeId,
                    is_deleted: false,
                  },
                  transaction,
                }
              );
            } else {
              throw createError;
            }
          }
        }
      }
    }

    // 4. Update project managers in junction table (if provided)
    if (normalizedPayload.projectManagerIds !== undefined) {
      // Logger.debug(request, '[Project Update] Updating project managers...', { count: normalizedPayload.projectManagerIds.length });
      // Deactivate all existing managers
      await project_manager.update(
        {
          is_active: false,
          updated_by: updatedBy,
          updated_at: now,
        },
        {
          where: {
            project_id: projectId,
            is_deleted: false,
          },
          transaction,
        }
      );

      // Create new project managers
      if (normalizedPayload.projectManagerIds.length > 0) {
        const uniqueManagerIds = [...new Set(normalizedPayload.projectManagerIds)];
        for (const employeeId of uniqueManagerIds) {
          try {
            await project_manager.create(
              {
                id: uuidv4(),
                project_id: projectId,
                employee_id: employeeId,
                is_active: true,
                is_deleted: false,
                created_by: updatedBy,
                created_at: now,
                updated_by: updatedBy,
                updated_at: now,
              },
              { transaction }
            );
          } catch (createError: any) {
            if (createError.name === 'SequelizeUniqueConstraintError') {
              // Reactivate if exists
              await project_manager.update(
                {
                  is_active: true,
                  updated_by: updatedBy,
                  updated_at: now,
                },
                {
                  where: {
                    project_id: projectId,
                    employee_id: employeeId,
                    is_deleted: false,
                  },
                  transaction,
                }
              );
            } else {
              throw createError;
            }
          }
        }
      }
    }

    // Commit transaction BEFORE fetching related data
    // Logger.debug(request, '[Project Update] Committing transaction...');
    await transaction.commit();
    // Logger.debug(request, '[Project Update] Transaction committed successfully');

    // 5. Fetch the updated project with all related data (outside transaction)
    // Logger.debug(request, '[Project Update] Fetching updated project with relations...');
    const updatedProject = await Projects.findByIdWithRelations(
      projectId,
      normalizedPayload.workspaceId
    );

    return {
      projectId,
      workspaceId: normalizedPayload.workspaceId,
      message: 'Project updated successfully',
      project: updatedProject,
    };
  } catch (error: any) {
    // Rollback transaction immediately on any error
    try {
      await transaction.rollback();
    } catch (rollbackError: any) {
      // Logger.error(request, '[Project Update] Error rolling back transaction', rollbackError);
    }

    // Logger.error(request, '[Project Update] Error occurred', error);

    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(500, error.message || 'Failed to update project', 'PROJECT_UPDATE_FAILED');
  }
};

export const deleteProjectById = async (
  projectId: string,
  payload: { workspaceId: string; deleted_by: string }
) => {
  try {
    const { workspaceId, deleted_by } = payload;

    const project = await Projects.findById(projectId, workspaceId);
    if (!project) {
      throw new AppError(404, 'Project not found', 'PROJECT_NOT_FOUND');
    }

    await Projects.softDeleteProject(projectId, deleted_by);

    return {
      projectId,
      workspaceId,
      message: 'Project deleted successfully',
    };
  } catch (error: any) {
    if (error instanceof AppError) {
      throw error;
    }
    // Logger.error(request, 'Error deleting project', error);
    throw new AppError(500, error.message || 'Failed to delete project', 'PROJECT_DELETE_FAILED');
  }
};

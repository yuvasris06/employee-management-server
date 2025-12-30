import { sequelize } from '@utils';
import { v4 as uuidv4 } from 'uuid';
import { AppError } from '@helpers';
import { Projects } from '@services';

interface GetProjectsPayload {
  offset?: number;
  limit?: number;
  search?: string;
  sort?: string;
  workspaceId: string;
}

interface CreateProjectPayload {
  projectName: string;
  clientName?: string;
  projectValue?: number;
  priceType?: string;
  startDate?: string;
  endDate?: string;
  deadline?: string;
  status: 'on-going' | 'completed' | 'on-hold' | 'yet-to-start';
  priority: 'high' | 'medium' | 'low';
  description?: string;
  completion?: number;
  teamHeadIds?: string[];
  teamMemberIds?: string[];
  projectManagerIds?: string[];
  createdBy: string;
  workspaceId: string;
}

interface UpdateProjectPayload {
  projectName?: string;
  clientName?: string;
  projectValue?: number;
  priceType?: string;
  startDate?: string;
  endDate?: string;
  deadline?: string;
  status?: 'on-going' | 'completed' | 'on-hold' | 'yet-to-start';
  priority?: 'high' | 'medium' | 'low';
  description?: string;
  completion?: number;
  teamHeadIds?: string[];
  teamMemberIds?: string[];
  projectManagerIds?: string[];
  updatedBy: string;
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
    console.error('Error validating duplicate project:', error?.message, error);
    throw new AppError(
      500,
      `Error checking for duplicate project: ${error?.message || 'Unknown error'}`,
      'DUPLICATE_CHECK_FAILED'
    );
  }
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

export const createProject = async (payload: CreateProjectPayload) => {
  // Validate duplicate project name BEFORE starting transaction
  await validateDuplicateProject(payload.projectName, payload.workspaceId);

  const transaction = await sequelize.transaction();

  try {
    const projectId = uuidv4();

    await Projects.createProject(
      {
        id: projectId,
        workspaceId: payload.workspaceId,
        projectName: payload.projectName,
        clientName: payload.clientName,
        projectValue: payload.projectValue,
        priceType: payload.priceType,
        startDate: payload.startDate ? new Date(payload.startDate) : undefined,
        endDate: payload.endDate ? new Date(payload.endDate) : undefined,
        deadline: payload.deadline ? new Date(payload.deadline) : undefined,
        status: payload.status,
        priority: payload.priority,
        description: payload.description,
        completion: payload.completion || 0,
        teamHeadIds: payload.teamHeadIds || [],
        teamMemberIds: payload.teamMemberIds || [],
        projectManagerIds: payload.projectManagerIds || [],
        createdBy: payload.createdBy,
        updatedBy: payload.createdBy,
      },
      transaction
    );

    await transaction.commit();
    return {
      projectId,
      workspaceId: payload.workspaceId,
      message: 'Project created successfully',
    };
  } catch (error: any) {
    console.error('Project creation failed:', error);
    await transaction.rollback();
    throw mapProjectCreationError(error);
  }
};

export const getProjects = async (payload: GetProjectsPayload) => {
  try {
    const { offset = 0, limit = 10, search, sort, workspaceId } = payload;

    const result = await Projects.findAll({
      search,
      offset,
      limit,
      sort,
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
    console.error('Error fetching projects:', error.message, error);
    throw new AppError(
      500,
      error.message || 'Failed to fetch projects',
      'PROJECTS_FETCH_FAILED'
    );
  }
};

export const getProjectById = async (payload: { id: string; workspaceId: string }) => {
  try {
    const { id, workspaceId } = payload;
    const project = await Projects.findById(id, workspaceId);

    if (!project) {
      throw new AppError(404, 'Project not found', 'PROJECT_NOT_FOUND');
    }

    return project;
  } catch (error: any) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Error fetching project by ID:', error.message, error);
    throw new AppError(500, error.message || 'Failed to fetch project', 'PROJECT_FETCH_FAILED');
  }
};

export const updateProjectById = async (
  projectId: string,
  payload: UpdateProjectPayload
) => {
  const transaction = await sequelize.transaction();
  try {
    const existingProject = await Projects.findById(projectId, payload.workspaceId);
    if (!existingProject) {
      throw new AppError(404, 'Project not found', 'PROJECT_NOT_FOUND');
    }

    // Check for duplicate project name if project name is being updated
    if (payload.projectName && payload.projectName !== existingProject.project_name) {
      await validateDuplicateProject(payload.projectName, payload.workspaceId, projectId);
    }

    await Projects.updateProject(
      projectId,
      {
        projectName: payload.projectName,
        clientName: payload.clientName,
        projectValue: payload.projectValue,
        priceType: payload.priceType,
        startDate: payload.startDate ? new Date(payload.startDate) : undefined,
        endDate: payload.endDate ? new Date(payload.endDate) : undefined,
        deadline: payload.deadline ? new Date(payload.deadline) : undefined,
        status: payload.status,
        priority: payload.priority,
        description: payload.description,
        completion: payload.completion,
        teamHeadIds: payload.teamHeadIds,
        teamMemberIds: payload.teamMemberIds,
        projectManagerIds: payload.projectManagerIds,
        updatedBy: payload.updatedBy,
      },
      transaction
    );

    await transaction.commit();

    return {
      projectId,
      workspaceId: payload.workspaceId,
      message: 'Project updated successfully',
    };
  } catch (error: any) {
    await transaction.rollback();
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Error updating project:', error.message, error);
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
    console.error('Error deleting project:', error.message, error);
    throw new AppError(500, error.message || 'Failed to delete project', 'PROJECT_DELETE_FAILED');
  }
};


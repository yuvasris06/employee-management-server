import { Transaction, Op } from 'sequelize';
import { project, employee_information } from '@models';

/* ---------- Payload Interfaces ---------- */
interface CreateProjectPayload {
  id: string;
  workspaceId: string;
  projectName: string;
  clientName?: string;
  projectValue?: number;
  priceType?: string;
  startDate?: Date;
  endDate?: Date;
  deadline?: Date;
  status: 'on-going' | 'completed' | 'on-hold' | 'yet-to-start';
  priority: 'high' | 'medium' | 'low';
  description?: string;
  completion?: number;
  teamHeadIds?: string[];
  teamMemberIds?: string[];
  projectManagerIds?: string[];
  createdBy: string;
  updatedBy: string;
}

interface UpdateProjectPayload {
  projectName?: string;
  clientName?: string;
  projectValue?: number;
  priceType?: string;
  startDate?: Date;
  endDate?: Date;
  deadline?: Date;
  status?: 'on-going' | 'completed' | 'on-hold' | 'yet-to-start';
  priority?: 'high' | 'medium' | 'low';
  description?: string;
  completion?: number;
  teamHeadIds?: string[];
  teamMemberIds?: string[];
  projectManagerIds?: string[];
  updatedBy: string;
}

interface FindAllOptions {
  search?: string;
  offset?: number;
  limit?: number;
  sort?: string;
  workspaceId: string;
  filter?: {
    status?: string[];
    priority?: string[];
  };
}

class Projects {
  /**
   * Find all projects with pagination, search, and filtering.
   * @param {FindAllOptions} options - Query options.
   * @returns {Promise<{ProjectResult: any[]; totalCount: number}>} - List of projects and total count.
   */
  static async findAll(
    options: FindAllOptions
  ): Promise<{ ProjectResult: any[]; totalCount: number }> {
    try {
      const { search, offset = 0, limit = 10, sort, workspaceId, filter } = options;

      // Base where clause with workspace scope
      const whereClause: any = {
        is_active: true,
        is_deleted: false,
        workspace_id: workspaceId,
      };

      // Apply filters
      if (filter?.status && filter.status.length > 0) {
        whereClause.status = { [Op.in]: filter.status };
      }

      if (filter?.priority && filter.priority.length > 0) {
        whereClause.priority = { [Op.in]: filter.priority };
      }

      // Sorting logic
      const orderClause: any =
        sort === 'desc'
          ? [['created_at', 'desc']]
          : sort === 'asc'
            ? [['created_at', 'asc']]
            : [['created_at', 'desc']];

      // Search conditions
      const searchConditions = buildProjectSearchConditions(search);
      const andConditions: any[] = [];
      if (searchConditions.length > 0) {
        andConditions.push(...searchConditions);
      }

      const { count, rows: ProjectResults } = await project.findAndCountAll({
        attributes: [
          'id',
          'workspace_id',
          'project_name',
          'client_name',
          'project_value',
          'price_type',
          'start_date',
          'end_date',
          'deadline',
          'status',
          'priority',
          'description',
          'completion',
          'team_head_ids',
          'team_member_ids',
          'project_manager_ids',
          'is_active',
          'created_at',
          'updated_at',
        ],
        order: orderClause,
        where: {
          ...whereClause,
          ...(andConditions.length > 0 && { [Op.and]: andConditions }),
        },
        limit,
        offset,
        distinct: true,
      });

      // Resolve employee names from IDs
      const resolvedProjects = await Promise.all(
        ProjectResults.map(async proj => {
          const projData: any = proj.toJSON();

          // Resolve team head names
          if (Array.isArray(projData.team_head_ids) && projData.team_head_ids.length > 0) {
            try {
              const teamHeads = await employee_information.findAll({
                where: {
                  id: { [Op.in]: projData.team_head_ids },
                  workspace_id: workspaceId,
                  is_deleted: false,
                },
                attributes: ['id', 'name'],
                raw: false,
              });

              const teamHeadNames = teamHeads
                .map((e: any) => {
                  const json = e.toJSON ? e.toJSON() : e;
                  return json.name;
                })
                .filter((name: string | undefined) => name);

              projData.team_head_names = teamHeadNames;
            } catch (error) {
              console.error('Error resolving team head names:', error);
              projData.team_head_names = [];
            }
          } else {
            projData.team_head_names = [];
          }

          // Resolve team member names
          if (Array.isArray(projData.team_member_ids) && projData.team_member_ids.length > 0) {
            try {
              const teamMembers = await employee_information.findAll({
                where: {
                  id: { [Op.in]: projData.team_member_ids },
                  workspace_id: workspaceId,
                  is_deleted: false,
                },
                attributes: ['id', 'name'],
                raw: false,
              });

              const teamMemberNames = teamMembers
                .map((e: any) => {
                  const json = e.toJSON ? e.toJSON() : e;
                  return json.name;
                })
                .filter((name: string | undefined) => name);

              projData.team_member_names = teamMemberNames;
            } catch (error) {
              console.error('Error resolving team member names:', error);
              projData.team_member_names = [];
            }
          } else {
            projData.team_member_names = [];
          }

          // Resolve project manager names
          if (
            Array.isArray(projData.project_manager_ids) &&
            projData.project_manager_ids.length > 0
          ) {
            try {
              const projectManagers = await employee_information.findAll({
                where: {
                  id: { [Op.in]: projData.project_manager_ids },
                  workspace_id: workspaceId,
                  is_deleted: false,
                },
                attributes: ['id', 'name'],
                raw: false,
              });

              const projectManagerNames = projectManagers
                .map((e: any) => {
                  const json = e.toJSON ? e.toJSON() : e;
                  return json.name;
                })
                .filter((name: string | undefined) => name);

              projData.project_manager_names = projectManagerNames;
            } catch (error) {
              console.error('Error resolving project manager names:', error);
              projData.project_manager_names = [];
            }
          } else {
            projData.project_manager_names = [];
          }

          return projData;
        })
      );

      return {
        ProjectResult: resolvedProjects,
        totalCount: count,
      };
    } catch (error: any) {
      console.error('Error in Projects.findAll:', error);
      throw error;
    }
  }

  /**
   * Find a project by ID.
   * @param {string} id - Project ID.
   * @param {string} workspaceId - Workspace ID.
   * @returns {Promise<any>} - Project data.
   */
  static async findById(id: string, workspaceId: string): Promise<any> {
    try {
      const projectData = await project.findOne({
        where: {
          id,
          workspace_id: workspaceId,
          is_deleted: false,
        },
        attributes: [
          'id',
          'workspace_id',
          'project_name',
          'client_name',
          'project_value',
          'price_type',
          'start_date',
          'end_date',
          'deadline',
          'status',
          'priority',
          'description',
          'completion',
          'team_head_ids',
          'team_member_ids',
          'project_manager_ids',
          'is_active',
          'created_at',
          'updated_at',
        ],
      });

      return projectData ? projectData.toJSON() : null;
    } catch (error: any) {
      console.error('Error in Projects.findById:', error);
      throw error;
    }
  }

  /**
   * Find project by name and workspace (for duplicate check).
   * @param {string} projectName - Project name.
   * @param {string} workspaceId - Workspace ID.
   * @param {string} excludeProjectId - Optional project ID to exclude from the check (for updates).
   * @returns {Promise<any>} - Existing project if found, null otherwise.
   */
  static async findByProjectName(
    projectName: string,
    workspaceId: string,
    excludeProjectId?: string
  ): Promise<any> {
    try {
      const whereClause: any = {
        project_name: projectName,
        workspace_id: workspaceId,
        is_deleted: false,
      };

      // Exclude the current project when checking for duplicates during update
      if (excludeProjectId) {
        whereClause.id = { [Op.ne]: excludeProjectId };
      }

      const existingProject = await project.findOne({
        where: whereClause,
        attributes: ['id', 'project_name', 'workspace_id'],
      });

      return existingProject ? existingProject.toJSON() : null;
    } catch (error: any) {
      console.error('Error finding project by name:', error.message, error);
      throw error;
    }
  }

  /**
   * Create a new project.
   * @param {CreateProjectPayload} payload - Project creation data.
   * @param {Transaction} transaction - Database transaction.
   * @returns {Promise<any>} - Created project.
   */
  static async createProject(
    payload: CreateProjectPayload,
    transaction: Transaction
  ): Promise<any> {
    try {
      // Ensure arrays are properly formatted for JSONB
      const teamHeadIds = Array.isArray(payload.teamHeadIds) ? payload.teamHeadIds : [];
      const teamMemberIds = Array.isArray(payload.teamMemberIds) ? payload.teamMemberIds : [];
      const projectManagerIds = Array.isArray(payload.projectManagerIds)
        ? payload.projectManagerIds
        : [];

      // Convert Date objects to strings in YYYY-MM-DD format for DATEONLY fields
      const formatDate = (date: Date | undefined): string | undefined => {
        if (!date) return undefined;
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };

      const newProject = await project.create(
        {
          id: payload.id,
          workspace_id: payload.workspaceId,
          project_name: payload.projectName,
          client_name: payload.clientName,
          project_value: payload.projectValue,
          price_type: payload.priceType,
          start_date: formatDate(payload.startDate),
          end_date: formatDate(payload.endDate),
          deadline: formatDate(payload.deadline),
          status: payload.status,
          priority: payload.priority,
          description: payload.description,
          completion: payload.completion || 0,
          team_head_ids: teamHeadIds,
          team_member_ids: teamMemberIds,
          project_manager_ids: projectManagerIds,
          created_by: payload.createdBy,
          updated_by: payload.updatedBy,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );

      return newProject.toJSON();
    } catch (error: any) {
      console.error('Error in Projects.createProject:', error);
      throw error;
    }
  }

  /**
   * Update an existing project.
   * @param {string} id - Project ID.
   * @param {UpdateProjectPayload} payload - Update data.
   * @param {Transaction} transaction - Database transaction.
   * @returns {Promise<any>} - Updated project.
   */
  static async updateProject(
    id: string,
    payload: UpdateProjectPayload,
    transaction: Transaction
  ): Promise<any> {
    try {
      // Convert Date objects to strings in YYYY-MM-DD format for DATEONLY fields
      const formatDate = (date: Date | undefined): string | undefined => {
        if (!date) return undefined;
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };

      const updateData: any = {};
      if (payload.projectName !== undefined) updateData.project_name = payload.projectName;
      if (payload.clientName !== undefined) updateData.client_name = payload.clientName;
      if (payload.projectValue !== undefined) updateData.project_value = payload.projectValue;
      if (payload.priceType !== undefined) updateData.price_type = payload.priceType;
      if (payload.startDate !== undefined) updateData.start_date = formatDate(payload.startDate);
      if (payload.endDate !== undefined) updateData.end_date = formatDate(payload.endDate);
      if (payload.deadline !== undefined) updateData.deadline = formatDate(payload.deadline);
      if (payload.status !== undefined) updateData.status = payload.status;
      if (payload.priority !== undefined) updateData.priority = payload.priority;
      if (payload.description !== undefined) updateData.description = payload.description;
      if (payload.completion !== undefined) updateData.completion = payload.completion;
      if (payload.teamHeadIds !== undefined)
        updateData.team_head_ids = Array.isArray(payload.teamHeadIds) ? payload.teamHeadIds : [];
      if (payload.teamMemberIds !== undefined)
        updateData.team_member_ids = Array.isArray(payload.teamMemberIds)
          ? payload.teamMemberIds
          : [];
      if (payload.projectManagerIds !== undefined)
        updateData.project_manager_ids = Array.isArray(payload.projectManagerIds)
          ? payload.projectManagerIds
          : [];
      updateData.updated_by = payload.updatedBy;
      updateData.updated_at = new Date();

      await project.update(updateData, {
        where: { id },
        transaction,
      });

      return { id };
    } catch (error: any) {
      console.error('Error in Projects.updateProject:', error);
      throw error;
    }
  }

  /**
   * Soft delete a project.
   * @param {string} id - Project ID.
   * @param {string} deletedBy - User ID who deleted the project.
   * @returns {Promise<void>}
   */
  static async softDeleteProject(id: string, deletedBy: string): Promise<void> {
    try {
      await project.update(
        {
          is_deleted: true,
          deleted_by: deletedBy,
          deleted_at: new Date(),
        },
        {
          where: { id },
        }
      );
    } catch (error: any) {
      console.error('Error in Projects.softDeleteProject:', error);
      throw error;
    }
  }
}

/**
 * Build search conditions for projects.
 * @param {string | undefined} search - Search query.
 * @returns {any[]} - Array of search conditions.
 */
function buildProjectSearchConditions(search?: string): any[] {
  const conditions: any[] = [];

  if (!search || search.trim() === '') {
    return conditions;
  }

  const searchTerm = `%${search.trim().toLowerCase()}%`;

  conditions.push({
    [Op.or]: [
      { project_name: { [Op.iLike]: searchTerm } },
      { client_name: { [Op.iLike]: searchTerm } },
      { description: { [Op.iLike]: searchTerm } },
    ],
  });

  return conditions;
}

export { Projects };

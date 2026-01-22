import { Transaction, Op } from 'sequelize';
import {
  project,
  employee_information,
  master_currency,
  master_project_status,
  master_project_priority,
  project_team_member,
  project_team_head,
  project_manager,
} from '@models';

/* ---------- Payload Interfaces ---------- */
interface CreateProjectPayload {
  id: string;
  workspaceId: string;
  projectName: string;
  clientName?: string;
  projectValue?: number;
  priceTypeId: number; // Currency ID from master_currencies
  startDate?: Date;
  endDate?: Date;
  deadline?: Date;
  statusId: number; // Status ID from master_project_statuses
  priorityId: number; // Priority ID from master_project_priorities
  description?: string;
  completion?: number;
  createdBy?: string;
  updatedBy?: string;
}

interface UpdateProjectPayload {
  projectName?: string;
  clientName?: string;
  projectValue?: number;
  priceTypeId?: number; // Currency ID from master_currencies
  statusId?: number; // Status ID from master_project_statuses
  priorityId?: number; // Priority ID from master_project_priorities
  startDate?: Date;
  endDate?: Date;
  deadline?: Date;
  description?: string;
  completion?: number;
  updatedBy?: string;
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

      // Log filter received (Logger will be used when request context is available)
      // Logger.debug(request, `Filter received: ${JSON.stringify(filter)}`);

      // Base where clause with workspace scope
      const whereClause: any = {
        is_active: true,
        is_deleted: false,
        workspace_id: workspaceId,
      };

      // Resolve status names to IDs from master_project_status table (OPTIMIZED: batch query instead of loop)
      let statusIds: number[] | undefined;
      if (filter?.status && filter.status.length > 0) {
        try {
          // Generate all variations for all status names at once (batch processing)
          const allVariations: string[] = [];
          filter.status.forEach(statusName => {
            const normalized = statusName.toLowerCase().trim();
            allVariations.push(
              normalized, // "yet to start"
              normalized.replace(/\s+/g, '-'), // "yet-to-start"
              normalized.replace(/-/g, ' '), // "yet to start" (if already hyphenated)
              normalized.replace(/\s+/g, '') // "yettostart" (no spaces)
            );
          });

          // Remove duplicate variations
          const uniqueVariations = [...new Set(allVariations)];

          // Build OR conditions for all variations (batch query)
          const statusConditions = uniqueVariations.map((variation: string) => ({
            name: { [Op.iLike]: variation },
          }));

          // Single batch query for all status name variations using Op.or
          const statusRecords = await master_project_status.findAll({
            where: {
              [Op.and]: [{ [Op.or]: statusConditions }, { is_active: true }],
            },
            attributes: ['id', 'name'],
            raw: true,
          });

          statusIds = [...new Set(statusRecords.map((r: any) => r.id))];

          if (statusIds.length === 0) {
            // Use Logger in production - for now keep console.warn for debugging
            // Logger.warn(request, `No status IDs found for filter: ${filter.status.join(', ')}`);
            // Temporary: will be replaced with Logger after request context is available
          }
        } catch (error: any) {
          // Use Logger in production - for now keep console.error
          // Logger.error(request, 'Error resolving status names to IDs', error);
          // Temporary: will be replaced with Logger after request context is available
          statusIds = undefined;
        }
      }

      // Resolve priority names to IDs from master_project_priority table (OPTIMIZED: batch query instead of loop)
      let priorityIds: number[] | undefined;
      if (filter?.priority && filter.priority.length > 0) {
        try {
          // Generate normalized priority names for batch query
          const normalizedPriorities = filter.priority.map(p => p.toLowerCase().trim());
          const uniquePriorities = [...new Set(normalizedPriorities)];

          // Build OR conditions for all priorities (batch query)
          const priorityConditions = uniquePriorities.map((priority: string) => ({
            name: { [Op.iLike]: priority },
          }));

          // Single batch query for all priority names using Op.or
          const priorityRecords = await master_project_priority.findAll({
            where: {
              [Op.and]: [{ [Op.or]: priorityConditions }, { is_active: true }],
            },
            attributes: ['id', 'name'],
            raw: true,
          });

          priorityIds = [...new Set(priorityRecords.map((r: any) => r.id))];

          if (priorityIds.length === 0) {
            // Use Logger in production - for now keep console.warn for debugging
            // Logger.warn(request, `No priority IDs found for filter: ${filter.priority.join(', ')}`);
            // Temporary: will be replaced with Logger after request context is available
          }
        } catch (error: any) {
          // Use Logger in production - for now keep console.error
          // Logger.error(request, 'Error resolving priority names to IDs', error);
          // Temporary: will be replaced with Logger after request context is available
          priorityIds = undefined;
        }
      }

      // Apply filters using IDs
      if (statusIds && statusIds.length > 0) {
        whereClause.status_id = { [Op.in]: statusIds };
        // Logger.debug(request, `Applied status filter with IDs: ${statusIds.join(', ')}`);
      } else if (filter?.status && filter.status.length > 0) {
        // Logger.warn(request, `Status filter provided but no IDs resolved. Filter: ${filter.status.join(', ')}`);
      }

      if (priorityIds && priorityIds.length > 0) {
        whereClause.priority_id = { [Op.in]: priorityIds };
        // Logger.debug(request, `Applied priority filter with IDs: ${priorityIds.join(', ')}`);
      } else if (filter?.priority && filter.priority.length > 0) {
        // Logger.warn(request, `Priority filter provided but no IDs resolved. Filter: ${filter.priority.join(', ')}`);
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

      // Fetch projects with master table associations
      const { count, rows: ProjectResults } = await project.findAndCountAll({
        attributes: [
          'id',
          'workspace_id',
          'project_name',
          'client_name',
          'project_value',
          'price_type_id',
          'status_id',
          'priority_id',
          'start_date',
          'end_date',
          'deadline',
          'description',
          'completion',
          'is_active',
          'created_at',
          'updated_at',
        ],
        include: [
          {
            model: master_currency,
            as: 'price_type_master_currency',
            attributes: ['id', 'name', 'description'],
            required: false,
          },
          {
            model: master_project_status,
            as: 'status_master_status',
            attributes: ['id', 'name', 'description'],
            required: false,
          },
          {
            model: master_project_priority,
            as: 'priority_master_priority',
            attributes: ['id', 'name', 'description'],
            required: false,
          },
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

      // Resolve team members, team heads, and project managers from junction tables
      const resolvedProjects = await Promise.all(
        ProjectResults.map(async proj => {
          const projData: any = proj.toJSON();
          const projectId = projData.id;

          // Get currency, status, priority from associations
          const currency = projData.price_type_master_currency;
          const status = projData.status_master_status;
          const priority = projData.priority_master_priority;

          // Fetch team members from junction table
          let teamMemberIds: string[] = [];
          let teamMemberNames: string[] = [];
          let teamMemberProfilePics: (string | null)[] = [];
          try {
            const teamMembers = await project_team_member.findAll({
              where: {
                project_id: projectId,
                is_active: true,
                is_deleted: false,
              },
              include: [
                {
                  model: employee_information,
                  as: 'employee',
                  attributes: ['id', 'name', 'email', 'profile_pic'],
                  required: false,
                },
              ],
            });

            teamMemberIds = teamMembers
              .map((tm: any) => {
                const tmJson = tm.toJSON ? tm.toJSON() : tm;
                return tmJson.employee?.id;
              })
              .filter((id: string | undefined) => id);

            const validMembers = teamMembers
              .map((tm: any) => {
                const tmJson = tm.toJSON ? tm.toJSON() : tm;
                return tmJson.employee;
              })
              .filter((emp: any) => emp);

            teamMemberNames = validMembers
              .map((emp: any) => emp.name)
              .filter((name: string | undefined) => name);
            teamMemberProfilePics = validMembers.map((emp: any) => emp.profile_pic || null);
          } catch (error) {
            // Logger.error(request, 'Error resolving team members', error);
          }

          // Fetch team heads from junction table
          let teamHeadIds: string[] = [];
          let teamHeadNames: string[] = [];
          let teamHeadProfilePics: (string | null)[] = [];
          try {
            const teamHeads = await project_team_head.findAll({
              where: {
                project_id: projectId,
                is_active: true,
                is_deleted: false,
              },
              include: [
                {
                  model: employee_information,
                  as: 'employee',
                  attributes: ['id', 'name', 'email', 'profile_pic'],
                  required: false,
                },
              ],
            });

            teamHeadIds = teamHeads
              .map((th: any) => {
                const thJson = th.toJSON ? th.toJSON() : th;
                return thJson.employee?.id;
              })
              .filter((id: string | undefined) => id);

            const validHeads = teamHeads
              .map((th: any) => {
                const thJson = th.toJSON ? th.toJSON() : th;
                return thJson.employee;
              })
              .filter((emp: any) => emp);

            teamHeadNames = validHeads
              .map((emp: any) => emp.name)
              .filter((name: string | undefined) => name);
            teamHeadProfilePics = validHeads.map((emp: any) => emp.profile_pic || null);
          } catch (error) {
            // Logger.error(request, 'Error resolving team heads', error);
          }

          // Fetch project managers from junction table
          let projectManagerIds: string[] = [];
          let projectManagerNames: string[] = [];
          try {
            const managers = await project_manager.findAll({
              where: {
                project_id: projectId,
                is_active: true,
                is_deleted: false,
              },
              include: [
                {
                  model: employee_information,
                  as: 'employee',
                  attributes: ['id', 'name', 'email'],
                  required: false,
                },
              ],
            });

            projectManagerIds = managers
              .map((pm: any) => {
                const pmJson = pm.toJSON ? pm.toJSON() : pm;
                return pmJson.employee?.id;
              })
              .filter((id: string | undefined) => id);

            projectManagerNames = managers
              .map((pm: any) => {
                const pmJson = pm.toJSON ? pm.toJSON() : pm;
                return pmJson.employee?.name;
              })
              .filter((name: string | undefined) => name);
          } catch (error) {
            // Logger.error(request, 'Error resolving project managers', error);
          }

          // Format response
          return {
            id: projData.id,
            workspace_id: projData.workspace_id,
            project_name: projData.project_name,
            client_name: projData.client_name,
            project_value: projData.project_value,
            price_type: currency ? currency.name : null, // String value for backward compatibility
            price_type_id: projData.price_type_id,
            status: status ? status.name : null, // String value for backward compatibility
            status_id: projData.status_id,
            priority: priority ? priority.name : null, // String value for backward compatibility
            priority_id: projData.priority_id,
            start_date: projData.start_date,
            end_date: projData.end_date,
            deadline: projData.deadline,
            description: projData.description,
            completion: projData.completion,
            team_head_ids: teamHeadIds,
            team_member_ids: teamMemberIds,
            project_manager_ids: projectManagerIds,
            team_head_names: teamHeadNames,
            team_member_names: teamMemberNames,
            project_manager_names: projectManagerNames,
            team_head_profile_pics: teamHeadProfilePics,
            team_member_profile_pics: teamMemberProfilePics,
            is_active: projData.is_active,
            created_at: projData.created_at,
            updated_at: projData.updated_at,
            // Additional details for new format
            currency: currency
              ? { id: currency.id, name: currency.name, description: currency.description }
              : null,
            statusDetails: status
              ? { id: status.id, name: status.name, description: status.description }
              : null,
            priorityDetails: priority
              ? { id: priority.id, name: priority.name, description: priority.description }
              : null,
          };
        })
      );

      return {
        ProjectResult: resolvedProjects,
        totalCount: count,
      };
    } catch (error: any) {
      // Logger.error(request, 'Error in Projects.findAll', error);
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
      // Logger.error(request, 'Error in Projects.findById', error);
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
      if (excludeProjectId && excludeProjectId.trim().length > 0) {
        whereClause.id = { [Op.ne]: excludeProjectId };
      }

      const existingProject = await project.findOne({
        where: whereClause,
        attributes: ['id', 'project_name', 'workspace_id'],
      });

      return existingProject ? existingProject.toJSON() : null;
    } catch (error: any) {
      // Logger.error(request, 'Error finding project by name', error);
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
      // Convert Date objects to strings in YYYY-MM-DD format for DATEONLY fields
      const formatDate = (date: Date | undefined): string | undefined => {
        if (!date) return undefined;
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };

      // Fetch actual status and priority names from database to map correctly
      // We already validated these exist, so this should always succeed
      const statusRecord = await master_project_status.findByPk(payload.statusId, {
        attributes: ['name'],
        transaction,
      });

      const priorityRecord = await master_project_priority.findByPk(payload.priorityId, {
        attributes: ['name'],
        transaction,
      });

      // Map status name to CHECK constraint value
      const getStatusString = (statusName: string | null | undefined): string => {
        if (!statusName) return 'yet-to-start';
        const name = statusName.toLowerCase().trim();
        // Map common variations to CHECK constraint values
        const statusMap: { [key: string]: string } = {
          'yet to start': 'yet-to-start',
          'yet-to-start': 'yet-to-start',
          yet_to_start: 'yet-to-start',
          'on going': 'on-going',
          'on-going': 'on-going',
          on_going: 'on-going',
          'in progress': 'on-going',
          'in-progress': 'on-going',
          in_progress: 'on-going',
          'on hold': 'on-hold',
          'on-hold': 'on-hold',
          on_hold: 'on-hold',
          paused: 'on-hold',
          completed: 'completed',
          complete: 'completed',
        };
        return statusMap[name] || 'yet-to-start'; // Default to 'yet-to-start'
      };

      // Map priority name to CHECK constraint value
      const getPriorityString = (priorityName: string | null | undefined): string => {
        if (!priorityName) return 'medium';
        const name = priorityName.toLowerCase().trim();
        // Map common variations to CHECK constraint values
        const priorityMap: { [key: string]: string } = {
          low: 'low',
          medium: 'medium',
          high: 'high',
        };
        return priorityMap[name] || 'medium'; // Default to 'medium'
      };

      const statusString = getStatusString(statusRecord?.name);
      const priorityString = getPriorityString(priorityRecord?.name);

      const newProject = await project.create(
        {
          id: payload.id,
          workspace_id: payload.workspaceId,
          project_name: payload.projectName,
          client_name: payload.clientName,
          project_value: payload.projectValue,
          price_type_id: payload.priceTypeId,
          price_type: null, // Deprecated field - set to null instead of empty string
          start_date: formatDate(payload.startDate),
          end_date: formatDate(payload.endDate),
          deadline: formatDate(payload.deadline),
          status_id: payload.statusId,
          status: statusString, // Map to valid CHECK constraint value
          priority_id: payload.priorityId,
          priority: priorityString, // Map to valid CHECK constraint value
          description: payload.description,
          completion: payload.completion || 0,
          created_by: payload.createdBy || null, // Set to null if not provided
          updated_by: payload.updatedBy || null, // Set to null if not provided
          created_at: new Date(),
          updated_at: new Date(),
        } as any, // Type assertion to handle deprecated field conflicts
        { transaction }
      );

      return newProject.toJSON();
    } catch (error: any) {
      // Logger.error(request, '[Projects.createProject] Error details', error);
      throw error;
    }
  }

  /**
   * Find a project by ID with all related data (currency, status, priority, teams).
   * @param {string} id - Project ID.
   * @param {string} workspaceId - Workspace ID.
   * @returns {Promise<any>} - Project data with relations.
   */
  static async findByIdWithRelations(id: string, workspaceId: string): Promise<any> {
    try {
      // Validate inputs
      if (!id || typeof id !== 'string' || id.trim().length === 0) {
        throw new Error('Project ID is required and must be a non-empty string');
      }
      if (!workspaceId || typeof workspaceId !== 'string' || workspaceId.trim().length === 0) {
        throw new Error('Workspace ID is required and must be a non-empty string');
      }

      // Fetch project
      const projectData = await project.findOne({
        where: {
          id: id.trim(),
          workspace_id: workspaceId.trim(),
          is_deleted: false,
        },
        attributes: [
          'id',
          'workspace_id',
          'project_name',
          'client_name',
          'project_value',
          'price_type_id',
          'status_id',
          'priority_id',
          'start_date',
          'end_date',
          'deadline',
          'description',
          'completion',
          'is_active',
          'created_by',
          'created_at',
          'updated_by',
          'updated_at',
        ],
      });

      if (!projectData) {
        return null;
      }

      const projectJson = projectData.toJSON();

      // Fetch related master data using associations
      const projectWithAssociations = await project.findByPk(id.trim(), {
        include: [
          {
            model: master_currency,
            as: 'price_type_master_currency',
            attributes: ['id', 'name', 'description'],
          },
          {
            model: master_project_status,
            as: 'status_master_status',
            attributes: ['id', 'name', 'description'],
          },
          {
            model: master_project_priority,
            as: 'priority_master_priority',
            attributes: ['id', 'name', 'description'],
          },
        ],
      });

      const projectWithAssocJson = projectWithAssociations?.toJSON() as any;
      const currency = projectWithAssocJson?.price_type_master_currency;
      const status = projectWithAssocJson?.status_master_status;
      const priority = projectWithAssocJson?.priority_master_priority;

      // Fetch team members with employees
      const teamMembers = await project_team_member.findAll({
        where: {
          project_id: id,
          is_active: true,
          is_deleted: false,
        },
        include: [
          {
            model: employee_information,
            as: 'employee',
            attributes: ['id', 'name', 'email', 'profile_pic'],
          },
        ],
      });

      // Fetch team heads with employees
      const teamHeads = await project_team_head.findAll({
        where: {
          project_id: id,
          is_active: true,
          is_deleted: false,
        },
        include: [
          {
            model: employee_information,
            as: 'employee',
            attributes: ['id', 'name', 'email', 'profile_pic'],
          },
        ],
      });

      // Fetch project managers with employees
      const managers = await project_manager.findAll({
        where: {
          project_id: id,
          is_active: true,
          is_deleted: false,
        },
        include: [
          {
            model: employee_information,
            as: 'employee',
            attributes: ['id', 'name', 'email', 'profile_pic'],
          },
        ],
      });

      // Extract status, priority, and currency as simple string values
      const statusName =
        status && typeof status === 'object' && status.name ? String(status.name) : null;

      const priorityName =
        priority && typeof priority === 'object' && priority.name ? String(priority.name) : null;

      const currencyName =
        currency && typeof currency === 'object' && currency.name ? String(currency.name) : null;

      // Fetch creator's employee information if created_by exists
      // Note: created_by is a user_id, so we need to find employee_information by user_id
      let createdByName: string | null = null;
      let createdByProfilePic: string | null = null;
      if (projectJson.created_by) {
        try {
          // Strategy 1: Look up by user_id with workspace filter
          let creator = await employee_information.findOne({
            where: {
              user_id: projectJson.created_by,
              workspace_id: workspaceId.trim(),
              is_deleted: false,
            },
            attributes: ['id', 'name', 'email', 'profile_pic'],
          });

          // Strategy 2: If not found, try by user_id without workspace filter (in case workspace changed)
          if (!creator) {
            // Logger.debug(request, '[Projects.findByIdWithRelations] Creator not found by user_id with workspace filter, trying without workspace...');
            creator = await employee_information.findOne({
              where: {
                user_id: projectJson.created_by,
                is_deleted: false,
              },
              attributes: ['id', 'name', 'email', 'profile_pic'],
            });
          }

          // Strategy 3: If still not found, try by id (in case created_by is actually an employee_id)
          if (!creator) {
            // Logger.debug(request, '[Projects.findByIdWithRelations] Creator not found by user_id, trying by employee id...');
            creator = await employee_information.findOne({
              where: {
                id: projectJson.created_by,
                workspace_id: workspaceId.trim(),
                is_deleted: false,
              },
              attributes: ['id', 'name', 'email', 'profile_pic'],
            });
          }

          // Strategy 4: Last resort - try by id without workspace filter
          if (!creator) {
            // Logger.debug(request, '[Projects.findByIdWithRelations] Creator not found by id with workspace, trying without workspace...');
            creator = await employee_information.findOne({
              where: {
                id: projectJson.created_by,
                is_deleted: false,
              },
              attributes: ['id', 'name', 'email', 'profile_pic'],
            });
          }

          if (creator) {
            const creatorJson = creator.toJSON();
            createdByName = creatorJson.name || creatorJson.email || null;
            createdByProfilePic = creatorJson.profile_pic || null;
            // Logger.debug(request, `[Projects.findByIdWithRelations] ✅ Creator found: ${createdByName} (user_id/employee_id: ${projectJson.created_by})`);
          } else {
            // Logger.warn(request, `[Projects.findByIdWithRelations] ⚠️ Creator NOT FOUND for created_by: ${projectJson.created_by} in workspace: ${workspaceId}`);
            // Logger.warn(request, `[Projects.findByIdWithRelations] Attempted lookups: user_id with workspace, user_id without workspace, id with workspace, id without workspace`);
            // Set to null so frontend can handle it
            createdByName = null;
            createdByProfilePic = null;
          }
        } catch (creatorError: any) {
          // Logger.error(request, '[Projects.findByIdWithRelations] ❌ Error fetching creator information', creatorError);
          // Don't fail the whole request if creator lookup fails
          createdByName = null;
          createdByProfilePic = null;
        }
      }

      // Format the response
      return {
        id: projectJson.id,
        projectName: projectJson.project_name,
        clientName: projectJson.client_name,
        projectValue: projectJson.project_value,
        startDate: projectJson.start_date,
        endDate: projectJson.end_date,
        deadline: projectJson.deadline,
        description: projectJson.description,
        completion: projectJson.completion || 0,
        createdBy: projectJson.created_by || null,
        createdByName: createdByName, // Employee name instead of just UUID
        createdByProfilePic: createdByProfilePic, // Employee profile picture
        created_at: projectJson.created_at || null,
        updatedBy: projectJson.updated_by || null,
        updated_at: projectJson.updated_at || null,
        currency: currencyName,
        status: statusName,
        priority: priorityName,
        // Also include full objects for detailed information if needed
        currencyDetails:
          currency && typeof currency === 'object' && currency.id
            ? {
                id: Number(currency.id),
                name: String(currency.name || ''),
                description: String(currency.description || ''),
              }
            : null,
        statusDetails:
          status && typeof status === 'object' && status.id
            ? {
                id: Number(status.id),
                name: String(status.name || ''),
                description: String(status.description || ''),
              }
            : null,
        priorityDetails:
          priority && typeof priority === 'object' && priority.id
            ? {
                id: Number(priority.id),
                name: String(priority.name || ''),
                description: String(priority.description || ''),
              }
            : null,
        teamMembers: teamMembers.map((tm: any) => {
          const tmJson = tm.toJSON ? tm.toJSON() : tm;
          return {
            id: tmJson.employee?.id || null,
            name: tmJson.employee?.name || null,
            email: tmJson.employee?.email || null,
            profilePic: tmJson.employee?.profile_pic || null,
          };
        }),
        teamHeads: teamHeads.map((th: any) => {
          const thJson = th.toJSON ? th.toJSON() : th;
          return {
            id: thJson.employee?.id || null,
            name: thJson.employee?.name || null,
            email: thJson.employee?.email || null,
            profilePic: thJson.employee?.profile_pic || null,
          };
        }),
        projectManagers: managers.map((pm: any) => {
          const pmJson = pm.toJSON ? pm.toJSON() : pm;
          return {
            id: pmJson.employee?.id || null,
            name: pmJson.employee?.name || null,
            email: pmJson.employee?.email || null,
            profilePic: pmJson.employee?.profile_pic || null,
          };
        }),
      };
    } catch (error: any) {
      // Logger.error(request, 'Error in Projects.findByIdWithRelations', error);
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
      if (payload.startDate !== undefined) updateData.start_date = formatDate(payload.startDate);
      if (payload.endDate !== undefined) updateData.end_date = formatDate(payload.endDate);
      if (payload.deadline !== undefined) updateData.deadline = formatDate(payload.deadline);
      if (payload.description !== undefined) updateData.description = payload.description;
      if (payload.completion !== undefined) updateData.completion = payload.completion;

      // Update ID fields
      if (payload.priceTypeId !== undefined) {
        updateData.price_type_id = payload.priceTypeId;
        updateData.price_type = null; // Deprecated field
      }
      if (payload.statusId !== undefined) {
        updateData.status_id = payload.statusId;
        // Map status ID to string for CHECK constraint
        const statusRecord = await master_project_status.findByPk(payload.statusId, {
          attributes: ['name'],
          transaction,
        });
        const getStatusString = (statusName: string | null | undefined): string => {
          if (!statusName) return 'yet-to-start';
          const name = statusName.toLowerCase().trim();
          const statusMap: { [key: string]: string } = {
            'yet to start': 'yet-to-start',
            'yet-to-start': 'yet-to-start',
            yet_to_start: 'yet-to-start',
            'on going': 'on-going',
            'on-going': 'on-going',
            on_going: 'on-going',
            'in progress': 'on-going',
            'in-progress': 'on-going',
            in_progress: 'on-going',
            'on hold': 'on-hold',
            'on-hold': 'on-hold',
            on_hold: 'on-hold',
            paused: 'on-hold',
            completed: 'completed',
            complete: 'completed',
          };
          return statusMap[name] || 'yet-to-start';
        };
        updateData.status = getStatusString(statusRecord?.name);
      }
      if (payload.priorityId !== undefined) {
        updateData.priority_id = payload.priorityId;
        // Map priority ID to string for CHECK constraint
        const priorityRecord = await master_project_priority.findByPk(payload.priorityId, {
          attributes: ['name'],
          transaction,
        });
        const getPriorityString = (priorityName: string | null | undefined): string => {
          if (!priorityName) return 'medium';
          const name = priorityName.toLowerCase().trim();
          const priorityMap: { [key: string]: string } = {
            low: 'low',
            medium: 'medium',
            high: 'high',
          };
          return priorityMap[name] || 'medium';
        };
        updateData.priority = getPriorityString(priorityRecord?.name);
      }

      if (payload.updatedBy !== undefined) {
        updateData.updated_by = payload.updatedBy || null;
      }
      updateData.updated_at = new Date();

      await project.update(updateData, {
        where: { id },
        transaction,
      });

      return { id };
    } catch (error: any) {
      // Logger.error(request, '[Projects.updateProject] Error details', error);
      throw error;
    }
  }

  /**
   * Soft delete a project and all related junction table records.
   * @param {string} id - Project ID.
   * @param {string} deletedBy - User ID who deleted the project.
   * @returns {Promise<void>}
   */
  static async softDeleteProject(id: string, deletedBy: string): Promise<void> {
    const transaction = await project.sequelize?.transaction();
    const now = new Date();

    try {
      // 1. Soft delete the project
      await project.update(
        {
          is_deleted: true,
          deleted_by: deletedBy,
          deleted_at: now,
        },
        {
          where: { id },
          transaction,
        }
      );

      // 2. Soft delete all team members
      await project_team_member.update(
        {
          is_deleted: true,
          deleted_by: deletedBy,
          deleted_at: now,
        },
        {
          where: {
            project_id: id,
            is_deleted: false,
          },
          transaction,
        }
      );

      // 3. Soft delete all team heads
      await project_team_head.update(
        {
          is_deleted: true,
          deleted_by: deletedBy,
          deleted_at: now,
        },
        {
          where: {
            project_id: id,
            is_deleted: false,
          },
          transaction,
        }
      );

      // 4. Soft delete all project managers
      await project_manager.update(
        {
          is_deleted: true,
          deleted_by: deletedBy,
          deleted_at: now,
        },
        {
          where: {
            project_id: id,
            is_deleted: false,
          },
          transaction,
        }
      );

      await transaction?.commit();
    } catch (commitError: any) {
      // Attempt rollback with error handling
      try {
        if (transaction) {
          await transaction.rollback();
          // Use Logger in production - for now keep console.error
          // Logger.info(request, 'Transaction rolled back successfully');
        }
      } catch (rollbackError: any) {
        // Use Logger in production - for now keep console.error
        // Logger.error(request, 'CRITICAL: Transaction rollback failed', rollbackError);
        // This is a critical error - transaction may be stuck
        // Consider alerting monitoring system
        // Logger.error(request, 'CRITICAL: Transaction rollback failed in Projects.softDeleteProject', rollbackError);
      }

      // Logger.error(request, 'Error in Projects.softDeleteProject', commitError);
      throw commitError;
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

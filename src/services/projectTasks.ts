import { Transaction, Op } from 'sequelize';
import {
  employee_information,
  project_task,
  master_task_status,
  master_project_priority,
} from '@models';

/* ---------- Payload Interfaces ---------- */
interface CreateTaskPayload {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  statusId: number;
  priorityId: number;
  estimatedHr?: string;
  actualHr?: string;
  assignedTo?: string;
  createdBy: string;
  updatedBy: string;
}

interface UpdateTaskPayload {
  title?: string;
  description?: string;
  statusId?: number;
  priorityId?: number;
  estimatedHr?: string;
  actualHr?: string;
  assignedTo?: string;
  updatedBy: string;
  projectId?: string;
}

interface FindAllOptions {
  projectId: string;
  workspaceId: string;
}

class ProjectTasks {
  /**
   * Find all tasks for a project.
   * @param {FindAllOptions} options - Query options.
   * @returns {Promise<any[]>} - List of tasks.
   */
  static async findAll(options: FindAllOptions): Promise<any[]> {
    try {
      const { projectId, workspaceId } = options;

      // Validate required parameters
      if (!projectId || projectId.trim() === '') {
        throw new Error('Project ID is required');
      }

      if (!workspaceId || workspaceId.trim() === '') {
        throw new Error('Workspace ID is required');
      }

      console.log(
        '[ProjectTasks.findAll] Fetching tasks for projectId:',
        projectId,
        'workspaceId:',
        workspaceId
      );

      const tasks = await project_task.findAll({
        where: {
          project_id: projectId,
          is_active: true,
          is_deleted: false,
        },
        attributes: [
          'id',
          'project_id',
          'title',
          'description',
          'status_id',
          'priority_id',
          'estimated_hr',
          'actual_hr',
          'assigned_to',
          'created_at',
          'created_by',
        ],
        include: [
          {
            model: master_task_status,
            as: 'status',
            attributes: ['id', 'name'],
            required: false,
          },
          {
            model: master_project_priority,
            as: 'priority',
            attributes: ['id', 'name'],
            required: false,
          },
          {
            model: employee_information,
            as: 'assigned_to_employee',
            attributes: ['id', 'name', 'profile_pic'],
            required: false,
          },
        ],
        order: [['created_at', 'DESC']],
      });

      console.log('[ProjectTasks.findAll] Found', tasks.length, 'tasks');

      // Debug: Log first task to check relationships
      if (tasks.length > 0) {
        const firstTask: any = tasks[0].toJSON();
        console.log('[ProjectTasks.findAll] First task sample:', {
          id: firstTask.id,
          status_id: firstTask.status_id,
          status_relation: firstTask.status
            ? { id: firstTask.status.id, name: firstTask.status.name }
            : 'null',
          priority_id: firstTask.priority_id,
          priority_relation: firstTask.priority
            ? { id: firstTask.priority.id, name: firstTask.priority.name }
            : 'null',
          assigned_to: firstTask.assigned_to,
          assigned_to_employee: firstTask.assigned_to_employee
            ? { id: firstTask.assigned_to_employee.id, name: firstTask.assigned_to_employee.name }
            : 'null',
        });
      }

      // Resolve task data with status, priority, and assignee names
      const resolvedTasks = tasks.map((task: any) => {
        const taskData: any = task.toJSON();

        // Extract status name from included relation
        const statusName = taskData.status?.name || null;
        taskData.status = statusName;
        taskData.status_name = statusName; // Add explicit status_name field
        taskData.status_id = taskData.status_id || null;

        // Extract priority name from included relation
        const priorityName = taskData.priority?.name || null;
        taskData.priority = priorityName;
        taskData.priority_name = priorityName; // Add explicit priority_name field
        taskData.priority_id = taskData.priority_id || null;

        // Extract assignee information
        taskData.assigned_to = taskData.assigned_to || null;
        taskData.assigned_to_name = taskData.assigned_to_employee?.name || null;
        taskData.assigned_to_profile_pic = taskData.assigned_to_employee?.profile_pic || null;

        // Remove the nested relationship objects
        delete taskData.assigned_to_employee;
        if (taskData.status && typeof taskData.status === 'object') {
          delete taskData.status;
          taskData.status = statusName; // Restore the name string
        }
        if (taskData.priority && typeof taskData.priority === 'object') {
          delete taskData.priority;
          taskData.priority = priorityName; // Restore the name string
        }

        // Initialize created_by_name - will be resolved below
        taskData.created_by_name = null;

        return taskData;
      });

      // Resolve created_by names for all tasks
      const userIds = [...new Set(resolvedTasks.map((t: any) => t.created_by).filter(Boolean))];
      if (userIds.length > 0) {
        const employees = await employee_information.findAll({
          where: {
            user_id: { [Op.in]: userIds },
            workspace_id: workspaceId,
            is_deleted: false,
          },
          attributes: ['user_id', 'name'],
          raw: false,
        });

        const userToNameMap = new Map();
        employees.forEach((emp: any) => {
          const json = emp.toJSON ? emp.toJSON() : emp;
          if (json.user_id) {
            userToNameMap.set(json.user_id, json.name);
          }
        });

        resolvedTasks.forEach((task: any) => {
          if (task.created_by) {
            task.created_by_name = userToNameMap.get(task.created_by) || null;
          }
        });
      }

      console.log('[ProjectTasks.findAll] Returning', resolvedTasks.length, 'resolved tasks');
      return resolvedTasks;
    } catch (error: any) {
      console.error('Error in ProjectTasks.findAll:', error);
      throw error;
    }
  }

  /**
   * Find a task by ID.
   * @param {string} id - Task ID.
   * @param {string} projectId - Project ID.
   * @param {string} workspaceId - Workspace ID for resolving names.
   * @returns {Promise<any>} - Task data.
   */
  static async findById(id: string, projectId: string, workspaceId?: string): Promise<any> {
    try {
      const taskData = await project_task.findOne({
        where: {
          id,
          project_id: projectId,
          is_active: true,
          is_deleted: false,
        },
        attributes: [
          'id',
          'title',
          'description',
          'status_id',
          'priority_id',
          'estimated_hr',
          'actual_hr',
          'assigned_to',
          'created_at',
        ],
        include: [
          {
            model: master_task_status,
            as: 'status',
            attributes: ['id', 'name'],
            required: false,
          },
          {
            model: master_project_priority,
            as: 'priority',
            attributes: ['id', 'name'],
            required: false,
          },
          {
            model: employee_information,
            as: 'assigned_to_employee',
            attributes: ['id', 'name', 'profile_pic'],
            required: false,
          },
        ],
      });

      if (!taskData) {
        return null;
      }

      const task: any = taskData.toJSON();

      // Extract status and priority names from relations
      const statusName = task.status?.name || null;
      const priorityName = task.priority?.name || null;
      let assignedToName = task.assigned_to_employee?.name || null;
      let assignedToProfilePic = task.assigned_to_employee?.profile_pic || null;

      // If assigned_to exists but assigned_to_name is missing (employee deleted or not found),
      // try to fetch the employee name directly
      if (task.assigned_to && !assignedToName) {
        try {
          const employee = await employee_information.findOne({
            where: {
              id: task.assigned_to,
              is_deleted: false,
            },
            attributes: ['id', 'name', 'profile_pic'],
          });

          if (employee) {
            const employeeJson = employee.toJSON ? employee.toJSON() : employee;
            assignedToName = employeeJson?.name || null;
            assignedToProfilePic = employeeJson?.profile_pic || null;
          }
        } catch (employeeError: any) {
          // Continue without employee name if fetch fails
          // Employee might be deleted or not exist
        }
      }

      // Return task data with resolved names
      return {
        id: task.id,
        title: task.title,
        description: task.description,
        status: statusName,
        status_name: statusName,
        status_id: task.status_id || null,
        priority: priorityName,
        priority_name: priorityName,
        priority_id: task.priority_id || null,
        estimated_hr: task.estimated_hr,
        actual_hr: task.actual_hr,
        assigned_to: task.assigned_to || null,
        assigned_to_name: assignedToName, // Ensure this is always returned, even if null
        assigned_to_profile_pic: assignedToProfilePic, // Include profile picture
        created_at: task.created_at,
      };
    } catch (error: any) {
      console.error('Error in ProjectTasks.findById:', error);
      throw error;
    }
  }

  /**
   * Create a new task.
   * @param {CreateTaskPayload} payload - Task creation data.
   * @param {Transaction} transaction - Database transaction.
   * @returns {Promise<any>} - Created task.
   */
  static async createTask(
    payload: CreateTaskPayload,
    transaction: Transaction | null
  ): Promise<any> {
    // Build task data object - only include fields that are defined
    const taskData: any = {
      id: payload.id,
      project_id: payload.projectId,
      title: payload.title,
      status_id: payload.statusId,
      priority_id: payload.priorityId,
      is_active: true,
      is_deleted: false,
      created_by: payload.createdBy,
      updated_by: payload.updatedBy,
      created_at: new Date(),
      updated_at: new Date(),
    };

    // Add optional fields only if they exist
    if (payload.description !== undefined && payload.description !== null) {
      taskData.description = payload.description;
    }
    if (payload.estimatedHr !== undefined && payload.estimatedHr !== null) {
      taskData.estimated_hr = payload.estimatedHr;
    }
    if (payload.actualHr !== undefined && payload.actualHr !== null) {
      taskData.actual_hr = payload.actualHr;
    }
    if (
      payload.assignedTo !== undefined &&
      payload.assignedTo !== null &&
      payload.assignedTo !== ''
    ) {
      taskData.assigned_to = payload.assignedTo;
    }

    console.log(
      '[ProjectTasks.createTask] Creating task with data:',
      JSON.stringify(taskData, null, 2)
    );

    // Create the task (like notes API - no transaction needed for single INSERT)
    const newTask = await project_task.create(taskData, {
      transaction: transaction || undefined, // Only use transaction if provided
    });

    console.log('[ProjectTasks.createTask] Task created successfully:', newTask.id);
    return newTask.toJSON();
  }

  /**
   * Update an existing task.
   * @param {string} id - Task ID.
   * @param {UpdateTaskPayload} payload - Update data.
   * @param {Transaction} transaction - Database transaction.
   * @returns {Promise<any>} - Updated task.
   */
  static async updateTask(
    id: string,
    payload: UpdateTaskPayload,
    transaction: Transaction
  ): Promise<any> {
    try {
      const updateData: any = {};
      if (payload.title !== undefined) updateData.title = payload.title;
      if (payload.description !== undefined) updateData.description = payload.description;
      if (payload.statusId !== undefined) updateData.status_id = payload.statusId;
      if (payload.priorityId !== undefined) updateData.priority_id = payload.priorityId;
      if (payload.estimatedHr !== undefined) updateData.estimated_hr = payload.estimatedHr;
      if (payload.actualHr !== undefined) updateData.actual_hr = payload.actualHr;
      if (payload.assignedTo !== undefined) updateData.assigned_to = payload.assignedTo || null;
      updateData.updated_by = payload.updatedBy || null;
      updateData.updated_at = new Date();
      updateData.is_active = true; // Reactivate if updating

      const whereClause: any = { id };
      if ((payload as any).projectId) {
        whereClause.project_id = (payload as any).projectId;
      }

      const [affectedRows] = await project_task.update(updateData, {
        where: whereClause,
        transaction,
      });

      if (affectedRows === 0) {
        throw new Error('Task not found or not updated');
      }

      return { id };
    } catch (error: any) {
      console.error('Error in ProjectTasks.updateTask:', error);
      throw error;
    }
  }

  /**
   * Soft delete a task.
   * @param {string} id - Task ID.
   * @param {string} deletedBy - User ID who deleted the task.
   * @param {string} projectId - Project ID for validation.
   * @returns {Promise<void>}
   */
  static async softDeleteTask(id: string, deletedBy: string, projectId?: string): Promise<void> {
    try {
      const whereClause: any = { id };
      if (projectId) {
        whereClause.project_id = projectId;
      }

      const [affectedRows] = await project_task.update(
        {
          is_deleted: true,
          is_active: false,
          deleted_by: deletedBy,
          deleted_at: new Date(),
        },
        {
          where: whereClause,
        }
      );

      if (affectedRows === 0) {
        throw new Error('Task not found or not deleted');
      }
    } catch (error: any) {
      console.error('Error in ProjectTasks.softDeleteTask:', error);
      throw error;
    }
  }
}

export { ProjectTasks };

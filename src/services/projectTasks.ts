import { Transaction, Op } from 'sequelize';
import { employee_information } from '@models';
import { project_task } from '../models/project_task';

/* ---------- Payload Interfaces ---------- */
interface CreateTaskPayload {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: 'on-going' | 'completed' | 'on-hold' | 'yet-to-start';
  priority: 'high' | 'medium' | 'low';
  estimatedHr?: string;
  actualHr?: string;
  assigneeIds?: string[];
  createdBy: string;
  updatedBy: string;
}

interface UpdateTaskPayload {
  title?: string;
  description?: string;
  status?: 'on-going' | 'completed' | 'on-hold' | 'yet-to-start';
  priority?: 'high' | 'medium' | 'low';
  estimatedHr?: string;
  actualHr?: string;
  assigneeIds?: string[];
  updatedBy: string;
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
          'status',
          'priority',
          'estimated_hr',
          'actual_hr',
          'assignee_ids',
          'created_at',
          'created_by',
        ],
        order: [['created_at', 'DESC']],
      });

      // Resolve assignee names and created_by name
      const resolvedTasks = await Promise.all(
        tasks.map(async (task: any) => {
          const taskData: any = task.toJSON();

          // Resolve assignee names
          if (
            Array.isArray(taskData.assignee_ids) &&
            taskData.assignee_ids.length > 0
          ) {
            try {
              const assignees = await employee_information.findAll({
                where: {
                  id: { [Op.in]: taskData.assignee_ids },
                  workspace_id: workspaceId,
                  is_deleted: false,
                },
                attributes: ['id', 'name'],
                raw: false,
              });

              const assigneeNames = assignees
                .map((e: any) => {
                  const json = e.toJSON ? e.toJSON() : e;
                  return json.name;
                })
                .filter((name: string | undefined) => name);

              taskData.assignee_names = assigneeNames;
            } catch (error) {
              console.error('Error resolving assignee names:', error);
              taskData.assignee_names = [];
            }
          } else {
            taskData.assignee_names = [];
          }

          // Resolve created_by name
          if (taskData.created_by) {
            try {
              const employee = await employee_information.findOne({
                where: {
                  user_id: taskData.created_by,
                  workspace_id: workspaceId,
                  is_deleted: false,
                },
                attributes: ['name'],
                raw: false,
              });

              if (employee) {
                const json = employee.toJSON ? employee.toJSON() : employee;
                taskData.created_by_name = json.name;
              }
            } catch (error) {
              console.error('Error resolving created_by name:', error);
            }
          }

          return taskData;
        })
      );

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
   * @returns {Promise<any>} - Task data.
   */
  static async findById(id: string, projectId: string): Promise<any> {
    try {
      const taskData = await project_task.findOne({
        where: {
          id,
          project_id: projectId,
          is_deleted: false,
        },
        attributes: [
          'id',
          'project_id',
          'title',
          'description',
          'status',
          'priority',
          'estimated_hr',
          'actual_hr',
          'assignee_ids',
          'created_at',
          'created_by',
        ],
      });

      return taskData ? taskData.toJSON() : null;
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
    transaction: Transaction
  ): Promise<any> {
    try {
      // Ensure assignee_ids is properly formatted for JSONB
      const assigneeIds = Array.isArray(payload.assigneeIds) ? payload.assigneeIds : [];

      const newTask = await project_task.create(
        {
          id: payload.id,
          project_id: payload.projectId,
          title: payload.title,
          description: payload.description,
          status: payload.status,
          priority: payload.priority,
          estimated_hr: payload.estimatedHr,
          actual_hr: payload.actualHr,
          assignee_ids: assigneeIds,
          created_by: payload.createdBy,
          updated_by: payload.updatedBy,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );

      return newTask.toJSON();
    } catch (error: any) {
      console.error('Error in ProjectTasks.createTask:', error);
      throw error;
    }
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
      if (payload.status !== undefined) updateData.status = payload.status;
      if (payload.priority !== undefined) updateData.priority = payload.priority;
      if (payload.estimatedHr !== undefined) updateData.estimated_hr = payload.estimatedHr;
      if (payload.actualHr !== undefined) updateData.actual_hr = payload.actualHr;
      if (payload.assigneeIds !== undefined) updateData.assignee_ids = Array.isArray(payload.assigneeIds) ? payload.assigneeIds : [];
      updateData.updated_by = payload.updatedBy;
      updateData.updated_at = new Date();

      await project_task.update(updateData, {
        where: { id },
        transaction,
      });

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
   * @returns {Promise<void>}
   */
  static async softDeleteTask(id: string, deletedBy: string): Promise<void> {
    try {
      await project_task.update(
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
      console.error('Error in ProjectTasks.softDeleteTask:', error);
      throw error;
    }
  }
}

export { ProjectTasks };


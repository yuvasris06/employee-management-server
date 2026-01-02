import { sequelize } from '@utils';
import { v4 as uuidv4 } from 'uuid';
import { AppError } from '@helpers';
import { ProjectTasks } from '@services';

interface CreateTaskPayload {
  projectId: string;
  title: string;
  description?: string;
  status: 'on-going' | 'completed' | 'on-hold' | 'yet-to-start';
  priority: 'high' | 'medium' | 'low';
  estimatedHr?: string;
  actualHr?: string;
  assigneeIds?: string[];
  createdBy: string;
  workspaceId: string;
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
  workspaceId: string;
}

export const createTask = async (payload: CreateTaskPayload) => {
  const transaction = await sequelize.transaction();

  try {
    const taskId = uuidv4();

    await ProjectTasks.createTask(
      {
        id: taskId,
        projectId: payload.projectId,
        title: payload.title,
        description: payload.description,
        status: payload.status,
        priority: payload.priority,
        estimatedHr: payload.estimatedHr,
        actualHr: payload.actualHr,
        assigneeIds: payload.assigneeIds || [],
        createdBy: payload.createdBy,
        updatedBy: payload.createdBy,
      },
      transaction
    );

    await transaction.commit();
    return {
      taskId,
      projectId: payload.projectId,
      message: 'Task created successfully',
    };
  } catch (error: any) {
    console.error('Task creation failed:', error);
    await transaction.rollback();
    throw new AppError(500, error.message || 'Task creation failed', 'TASK_CREATION_FAILED');
  }
};

export const getTasks = async (payload: { projectId: string; workspaceId: string }) => {
  try {
    const tasks = await ProjectTasks.findAll({
      projectId: payload.projectId,
      workspaceId: payload.workspaceId,
    });

    return tasks;
  } catch (error: any) {
    console.error('Error fetching tasks:', error.message, error);
    throw new AppError(
      500,
      error.message || 'Failed to fetch tasks',
      'TASKS_FETCH_FAILED'
    );
  }
};

export const getTaskById = async (payload: { id: string; projectId: string }) => {
  try {
    const task = await ProjectTasks.findById(payload.id, payload.projectId);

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
  payload: UpdateTaskPayload & { projectId: string }
) => {
  const transaction = await sequelize.transaction();
  try {
    const existingTask = await ProjectTasks.findById(taskId, payload.projectId);
    if (!existingTask) {
      throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND');
    }

    await ProjectTasks.updateTask(
      taskId,
      {
        title: payload.title,
        description: payload.description,
        status: payload.status,
        priority: payload.priority,
        estimatedHr: payload.estimatedHr,
        actualHr: payload.actualHr,
        assigneeIds: payload.assigneeIds,
        updatedBy: payload.updatedBy,
      },
      transaction
    );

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
      throw new AppError(404, 'Task not found', 'TASK_NOT_FOUND');
    }

    await ProjectTasks.softDeleteTask(taskId, payload.deleted_by);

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


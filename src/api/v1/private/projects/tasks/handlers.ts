import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError, Logger, handleResponse, responseType } from '@helpers';
import { createTask, getTasks, getTaskById, updateTaskById, deleteTaskById } from '@interactors';
import { postRequestInfo, queryRequestInfo } from '@mappers';

export async function CREATE_TASK(
  request: FastifyRequest<{ Params: { projectId: string } }>,
  reply: FastifyReply
): Promise<void> {
  try {
    const { workspaceId, decodedToken, ...rest } = postRequestInfo(request);
    const { projectId } = request.params;

    const result = await createTask({
      ...rest,
      projectId,
      createdBy: decodedToken?.userId,
      workspaceId,
    });

    return handleResponse(request, reply, responseType?.OK, {
      data: result,
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);

    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        isError: true,
        message: error.message,
        code: error.code,
        origin: request.url,
        timestamp: new Date(),
      });
    }

    return handleResponse(request, reply, responseType?.INTERNAL_SERVER_ERROR, {
      error: {
        message: error?.message || 'Task creation failed',
      },
    });
  }
}

export async function GET_TASKS(
  request: FastifyRequest<{ Params: { projectId: string } }>,
  reply: FastifyReply
): Promise<void> {
  try {
    const { workspaceId } = queryRequestInfo(request);
    const { projectId } = request.params;

    const tasks = await getTasks({
      projectId,
      workspaceId,
    });

    return handleResponse(request, reply, responseType?.OK, {
      data: tasks,
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);

    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        isError: true,
        message: error.message,
        code: error.code,
        origin: request.url,
        timestamp: new Date(),
      });
    }

    return handleResponse(request, reply, responseType?.INTERNAL_SERVER_ERROR, {
      error: {
        message: error?.message || 'Failed to fetch tasks',
      },
    });
  }
}

export async function GET_TASK(
  request: FastifyRequest<{ Params: { projectId: string; taskId: string } }>,
  reply: FastifyReply
): Promise<void> {
  try {
    const { projectId, taskId } = request.params;

    const task = await getTaskById({
      id: taskId,
      projectId,
    });

    return handleResponse(request, reply, responseType?.OK, {
      data: task,
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);

    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        isError: true,
        message: error.message,
        code: error.code,
        origin: request.url,
        timestamp: new Date(),
      });
    }

    return handleResponse(request, reply, responseType?.INTERNAL_SERVER_ERROR, {
      error: {
        message: error?.message || 'Failed to fetch task',
      },
    });
  }
}

export async function UPDATE_TASK(
  request: FastifyRequest<{ Params: { projectId: string; taskId: string } }>,
  reply: FastifyReply
): Promise<void> {
  try {
    const { workspaceId, decodedToken, ...rest } = postRequestInfo(request);
    const { projectId, taskId } = request.params;

    const result = await updateTaskById(taskId, {
      ...rest,
      projectId,
      updatedBy: decodedToken?.userId,
      workspaceId,
    });

    return handleResponse(request, reply, responseType?.OK, {
      data: result,
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);

    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        isError: true,
        message: error.message,
        code: error.code,
        origin: request.url,
        timestamp: new Date(),
      });
    }

    return handleResponse(request, reply, responseType?.INTERNAL_SERVER_ERROR, {
      error: {
        message: error?.message || 'Task update failed',
      },
    });
  }
}

export async function DELETE_TASK(
  request: FastifyRequest<{ Params: { projectId: string; taskId: string } }>,
  reply: FastifyReply
): Promise<void> {
  try {
    const { decodedToken } = queryRequestInfo(request);
    const { projectId, taskId } = request.params;

    const result = await deleteTaskById(taskId, {
      projectId,
      deleted_by: decodedToken?.userId,
    });

    return handleResponse(request, reply, responseType?.OK, {
      data: result,
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);

    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        isError: true,
        message: error.message,
        code: error.code,
        origin: request.url,
        timestamp: new Date(),
      });
    }

    return handleResponse(request, reply, responseType?.INTERNAL_SERVER_ERROR, {
      error: {
        message: error?.message || 'Task deletion failed',
      },
    });
  }
}


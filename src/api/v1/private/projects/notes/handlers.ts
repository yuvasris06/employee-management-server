import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError, Logger, handleResponse, responseType } from '@helpers';
import { createNote, getNotes, getNoteById, updateNoteById, deleteNoteById } from '@interactors';
import { postRequestInfo, queryRequestInfo } from '@mappers';

export async function CREATE_NOTE(
  request: FastifyRequest<{ Params: { projectId: string } }>,
  reply: FastifyReply
): Promise<void> {
  try {
    const { workspaceId, decodedToken, ...rest } = postRequestInfo(request);
    const { projectId } = request.params;

    const result = await createNote({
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
        message: error?.message || 'Note creation failed',
      },
    });
  }
}

export async function GET_NOTES(
  request: FastifyRequest<{ Params: { projectId: string } }>,
  reply: FastifyReply
): Promise<void> {
  try {
    const { workspaceId } = queryRequestInfo(request);
    const { projectId } = request.params;

    const notes = await getNotes({
      projectId,
      workspaceId,
    });

    return handleResponse(request, reply, responseType?.OK, {
      data: notes,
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
        message: error?.message || 'Failed to fetch notes',
      },
    });
  }
}

export async function GET_NOTE(
  request: FastifyRequest<{ Params: { projectId: string; noteId: string } }>,
  reply: FastifyReply
): Promise<void> {
  try {
    const { projectId, noteId } = request.params;

    const note = await getNoteById({
      id: noteId,
      projectId,
    });

    return handleResponse(request, reply, responseType?.OK, {
      data: note,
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
        message: error?.message || 'Failed to fetch note',
      },
    });
  }
}

export async function UPDATE_NOTE(
  request: FastifyRequest<{ Params: { projectId: string; noteId: string } }>,
  reply: FastifyReply
): Promise<void> {
  try {
    const { workspaceId, decodedToken, ...rest } = postRequestInfo(request);
    const { projectId, noteId } = request.params;

    const result = await updateNoteById(noteId, {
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
        message: error?.message || 'Note update failed',
      },
    });
  }
}

export async function DELETE_NOTE(
  request: FastifyRequest<{ Params: { projectId: string; noteId: string } }>,
  reply: FastifyReply
): Promise<void> {
  try {
    const { decodedToken } = queryRequestInfo(request);
    const { projectId, noteId } = request.params;

    const result = await deleteNoteById(noteId, {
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
        message: error?.message || 'Note deletion failed',
      },
    });
  }
}


import { FastifyReply, FastifyRequest } from 'fastify';
import { updateDepartment } from '@interactors';
import { Logger, handleResponse, responseType } from '@helpers';

export async function UPDATE(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    // -----------------------------
    //  MAPPER
    // -----------------------------
    const { id, name, description } = request.body as {
      id: number;
      name?: string;
      description?: string;
    };

    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await updateDepartment(id, { name, description });
    // -----------------------------
    // -----------------------------
    //  RESPONSE
    // -----------------------------
    return handleResponse(request, reply, responseType.OK, {
      data: result,
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);

    if (error.message.includes('not found')) {
      return handleResponse(request, reply, responseType.NOT_FOUND, {
        error: { message: 'Department not found or already inactive' },
      });
    }

    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
      error: { message: error.message },
    });
  }
}

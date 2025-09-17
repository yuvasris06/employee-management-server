import { FastifyReply, FastifyRequest } from 'fastify';
import { postRequestInfo } from '@mappers';
import { createDesignation } from '@interactors';
import { Logger, handleResponse, responseType } from '@helpers';

export async function CREATE(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    // -----------------------------
    //  MAPPER
    // -----------------------------
    const { name, description } = postRequestInfo(request);
    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await createDesignation(name, description);
    // -----------------------------
    //  RESPONSE
    // -----------------------------
   return handleResponse(request, reply, responseType?.CREATED, {
        data: result,
      });
    } catch (error: any) {
        Logger.error(request, error.message, error);
        if (error.message.includes('already exists')) {
          return handleResponse(request, reply, responseType?.BAD_REQUEST, {
             error: { message: 'Designation name already exists, please use another name' }
            });
        }
        return handleResponse(request, reply, responseType?.INTERNAL_SERVER_ERROR, {
            error: { Message: error.message}
        });                     
    }
}
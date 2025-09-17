import { FastifyReply, FastifyRequest } from 'fastify';
import {  deleteDesignation } from '@interactors';
import { Logger, handleResponse, responseType } from '@helpers';


 
export async function DELETE (request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    // -----------------------------
    //  MAPPER
    // -----------------------------
   const { id } = request.body as { id: number };

    await deleteDesignation(id);
    // -----------------------------
    //  RESPONSE
    // -----------------------------
    return handleResponse(request, reply, responseType?.OK, {
       data: { message: 'Designation deleted successfully' }
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);
    
    if(error.message.includes('not found')) {
      return handleResponse(request, reply, responseType?.NOT_FOUND, {
        error: { message: 'Designation not found or already inactive' }
      });
    }
    return handleResponse(request, reply, responseType?.INTERNAL_SERVER_ERROR, {
      error: { message: error.message }
    });
  }
}
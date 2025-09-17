import { FastifyReply, FastifyRequest } from 'fastify';
import { deleteDepartment } from '@interactors';
import { Logger, handleResponse, responseType } from '@helpers';


 
export async function DELETE (request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    // -----------------------------
    //  MAPPER
    // -----------------------------
   const { id } = request.body as { id: number };
    await deleteDepartment(id);
    // -----------------------------
    //  RESPONSE
    // -----------------------------
    return handleResponse(request, reply, responseType?.OK, {
       data: { message: 'Department deleted successfully' }
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);
    
    if(error.message.includes('not found')) {
      return handleResponse(request, reply, responseType?.NOT_FOUND, {
        error: { message: 'Department not found or already inactive' }
      });
    }
    return handleResponse(request, reply, responseType?.INTERNAL_SERVER_ERROR, {
      error: { message: error.message }
    });
  }
}
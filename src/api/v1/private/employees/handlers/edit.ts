import { FastifyReply, FastifyRequest } from 'fastify';
import { Logger, handleResponse, responseType } from '@helpers';
import { editEmployeeById } from '@interactors';


export async function EDIT_EMPLOYEE(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {

    // -----------------------------
    //  MAPPERS
    // -----------------------------
    const { id } = request.params as { id: string };
    

    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await editEmployeeById(id, request.body as any);

    // -----------------------------
    //  RESPONSE
    // -----------------------------

    return handleResponse(request, reply, responseType.OK, { data: result });
  } catch (error: any) {
        // -----------------------------
    //  ERROR HANDLING
    // -----------------------------
    Logger.error(request, error.message, error);
    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
        error: {  message: 'Employee update failed'},
    });
  }
}

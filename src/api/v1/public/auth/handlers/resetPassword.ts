import { FastifyRequest, FastifyReply } from 'fastify';
import { resetPassword as reset } from '@interactors';
import { AuthenticatedFastifyInstance } from '@types';
import { handleResponse, responseType } from '@helpers';


/**
 * Resets the user's password with the given token and newPassword.
 * @param request - FastifyRequest object containing the token and newPassword.
 * @param reply - FastifyReply object to send the response.
 * @param fastify - AuthenticatedFastifyInstance to use for generating the authentication token.
 * @returns A promise that resolves to a response object with a custom message indicating the password has been reset successfully.
 * @throws {Error} If the token or newPassword is missing, or if there is an error resetting the password. The error will have a statusCode property set to 400 or 500, respectively.
 */
export async function resetPassword(
  request: FastifyRequest,
  reply: FastifyReply,
  fastify: AuthenticatedFastifyInstance
) {
  const authHeader = request.headers.authorization;
  const token = authHeader?.replace('Bearer ', '');
  const { newPassword } = request.body as { newPassword?: string };

  if (!token || !newPassword) {
    return handleResponse(request, reply, responseType?.BAD_REQUEST, {
        error: { message: 'Missing token or newPassword' },
      });
  }

  try {
    await reset(token, newPassword, fastify);

    return handleResponse(request, reply, responseType?.OK, {
      data: {},
      customMessage: 'Password has been reset successfully',
    });
  } catch (error: any) {
    return handleResponse(request, reply, responseType?.INTERNAL_SERVER_ERROR, {
      error: { message: error.message },
    });
  }
}

import { FastifyReply, FastifyRequest } from 'fastify';
import { handleResponse, responseType } from '@helpers';
import { forgotPassword as forgot } from '@interactors';
import { postRequestInfo } from '@mappers';
import { AuthenticatedFastifyInstance } from '@types';

/**
 * Handles the forgot password request, validates the request body using Zod schema,
 * calls the `forgotPassword` interactor to send the reset password email, and returns a successful response.
 * @param request - The request object containing the email ID in the body.
 * @param reply - The reply object to send the response.
 * @param fastify - The Fastify instance to pass to the `forgotPassword` interactor.
 * @returns A promise that resolves to a response object with a custom message indicating the password reset link has been sent to the email.
 */
export async function forgotPassword(
  request: FastifyRequest,
  reply: FastifyReply,
  fastify: AuthenticatedFastifyInstance
) {
  const { emailId } = postRequestInfo(request);

  if (!emailId) {
     return handleResponse(request, reply, responseType?.BAD_REQUEST, {
        error: { message: 'Missing emailId' },
      });
  }

  try {
    await forgot(emailId, fastify);

    return handleResponse(request, reply, responseType?.OK, {
      data: {},
      customMessage: 'Password reset link has been sent to your email',
    });
  } catch (error: any) {
    return handleResponse(request, reply, responseType?.INTERNAL_SERVER_ERROR, {
      error: { message: error.message },
    });
  }
}

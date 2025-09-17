import { FastifyRequest, FastifyReply } from 'fastify';
import { resetPassword as reset } from '@interactors';
import { postRequestInfo } from '@mappers';
import { AuthenticatedFastifyInstance } from '@types';
import { handleResponse, responseType } from '@helpers';

export async function resetPassword(
  request: FastifyRequest,
  reply: FastifyReply,
  fastify: AuthenticatedFastifyInstance
) {
  const { token, newPassword } = postRequestInfo(request);

  if (!token || !newPassword) {
    return reply.status(400).send({ error: 'Missing token or newPassword' });
  }

  try {
    await reset(token, newPassword, fastify);

    return handleResponse(request, reply, responseType?.OK, {
      data: {},
      customMessage: 'Password has been reset successfully',
    });
  } catch (error: any) {
    return reply.status(error.statusCode || 500).send({ error: error.message });
  }
}


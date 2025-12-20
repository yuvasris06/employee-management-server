import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';

const users: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get('/list', { schema: schema.GET_USERS }, handler.GET_USERS);
};

export default users;


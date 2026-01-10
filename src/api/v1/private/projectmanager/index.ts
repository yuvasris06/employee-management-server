import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';

const getProjectManagers: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get('/list', { schema: schema.GET_PROJECT_MANAGERS }, handler.GET_PROJECT_MANAGERS);
};

export default getProjectManagers;

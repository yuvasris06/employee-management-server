import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';

const getMasterProjectPriority: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get(
    '/list',
    { schema: schema.GET_MASTER_PROJECT_PRIORITY },
    handler.GET_MASTER_PROJECT_PRIORITY
  );
};

export default getMasterProjectPriority;

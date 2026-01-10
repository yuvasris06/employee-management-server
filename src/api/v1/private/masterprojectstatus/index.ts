import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';

const getMasterProjectStatus: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get(
    '/list',
    { schema: schema.GET_MASTER_PROJECT_STATUS },
    handler.GET_MASTER_PROJECT_STATUS
  );
};

export default getMasterProjectStatus;

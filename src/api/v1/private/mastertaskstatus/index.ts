import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';

const getMasterTaskStatus: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get('/list', { schema: schema.GET_MASTER_TASK_STATUS }, handler.GET_MASTER_TASK_STATUS);
};

export default getMasterTaskStatus;

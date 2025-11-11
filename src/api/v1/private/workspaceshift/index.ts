import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';


const workspaceshifts: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get('/get', { schema: schema.GET_WORKSPACE_SHIFT }, handler.GET_WORKSPACE_SHIFT);
};

export default workspaceshifts;

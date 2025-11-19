import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';

const workspaces: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get('/getLogo', { schema: schema.GET_LOGO }, handler.GET_LOGO);
  fastify.get('/departments', { schema: schema.GET_DEPARTMENTS }, handler.GET_DEPARTMENTS);
  fastify.get('/designations', { schema: schema.GET_DESIGNATIONS }, handler.GET_DESIGNATIONS);
};

export default workspaces;

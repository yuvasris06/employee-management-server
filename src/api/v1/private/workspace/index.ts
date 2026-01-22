import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';

const workspaces: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get('/getLogo', { schema: schema.GET_LOGO }, handler.GET_LOGO);
  fastify.get('/departments', { schema: schema.GET_DEPARTMENTS }, handler.GET_DEPARTMENTS);
  fastify.get('/designations', { schema: schema.GET_DESIGNATIONS }, handler.GET_DESIGNATIONS);
  fastify.post('/departments', { schema: schema.ADD_DEPARTMENT }, handler.ADD_DEPARTMENT);
  fastify.post('/designations', { schema: schema.ADD_DESIGNATION }, handler.ADD_DESIGNATION);
  fastify.delete(
    '/designations/:id',
    { schema: schema.REMOVE_DESIGNATION },
    handler.REMOVE_DESIGNATION
  );
};

export default workspaces;

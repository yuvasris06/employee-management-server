import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';

const workspaces: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get('/list', { schema: schema.GET_EMPLOYEES }, handler.GET_EMPLOYEES);
  fastify.post('/create', { schema: schema.CREATE_EMPLOYEE }, handler.CREATE_EMPLOYEE);
  fastify.get('/:id', { schema: schema.VIEW_EMPLOYEE }, handler.VIEW_EMPLOYEE);
  fastify.put('/:id', { schema: schema.EDIT_EMPLOYEE }, handler.EDIT_EMPLOYEE);
  fastify.delete('/:id', { schema: schema.DELETE_EMPLOYEE }, handler.DELETE_EMPLOYEE);
};

export default workspaces;

import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';

const workspaces: FastifyPluginAsync = async (fastify): Promise<void> => {
  // Static routes first (exact matches)
  fastify.get('/list', { schema: schema.GET_EMPLOYEES }, handler.GET_EMPLOYEES);
  fastify.get(
    '/basic-info',
    { schema: schema.GET_EMPLOYEE_BASIC_INFO },
    handler.GET_EMPLOYEE_BASIC_INFO
  );
  fastify.post('/create', { schema: schema.CREATE_EMPLOYEE }, handler.CREATE_EMPLOYEE);

  // Generic routes (must come after specific routes)
  fastify.get('/:id', { schema: schema.VIEW_EMPLOYEE }, handler.VIEW_EMPLOYEE);
  fastify.put('/:id', { schema: schema.EDIT_EMPLOYEE }, handler.EDIT_EMPLOYEE);
  fastify.delete('/:id', { schema: schema.DELETE_EMPLOYEE }, handler.DELETE_EMPLOYEE);
};

export default workspaces;

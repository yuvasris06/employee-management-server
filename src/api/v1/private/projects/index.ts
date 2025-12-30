import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';

const projects: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get('/list', { schema: schema.GET_PROJECTS }, handler.GET_PROJECTS);
  fastify.post('/create', { schema: schema.CREATE_PROJECT }, handler.CREATE_PROJECT);
  fastify.get('/:id', { schema: schema.VIEW_PROJECT }, handler.VIEW_PROJECT);
  fastify.put('/:id', { schema: schema.EDIT_PROJECT }, handler.EDIT_PROJECT);
  fastify.delete('/:id', { schema: schema.DELETE_PROJECT }, handler.DELETE_PROJECT);
};

export default projects;


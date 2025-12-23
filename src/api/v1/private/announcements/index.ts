import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';

const announcements: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get('/list', { schema: schema.GET_ANNOUNCEMENTS }, handler.GET_ANNOUNCEMENTS);
  fastify.post('/create', { schema: schema.CREATE_ANNOUNCEMENT }, handler.CREATE_ANNOUNCEMENT);
  fastify.get('/:id', { schema: schema.VIEW_ANNOUNCEMENT }, handler.VIEW_ANNOUNCEMENT);
  fastify.put('/:id', { schema: schema.EDIT_ANNOUNCEMENT }, handler.EDIT_ANNOUNCEMENT);
  fastify.delete('/:id', { schema: schema.DELETE_ANNOUNCEMENT }, handler.DELETE_ANNOUNCEMENT);
};

export default announcements;


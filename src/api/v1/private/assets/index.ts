import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';

const assets: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get('/list', { schema: schema.GET_ASSETS }, handler.GET_ASSETS);
  fastify.post('/create', { schema: schema.CREATE_ASSET }, handler.CREATE_ASSET);
  fastify.get('/:id', { schema: schema.VIEW_ASSET }, handler.VIEW_ASSET);
  fastify.put('/:id', { schema: schema.EDIT_ASSET }, handler.EDIT_ASSET);
  fastify.delete('/:id', { schema: schema.DELETE_ASSET }, handler.DELETE_ASSET);
};

export default assets;


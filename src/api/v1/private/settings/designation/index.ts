import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';

const designation: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get('/list', { schema: schema.LIST }, handler.LIST);
  fastify.post('/create', { schema: schema.CREATE }, handler.CREATE);
  fastify.delete('/:id', { schema: schema.DELETE }, handler.DELETE);
};

export default designation;

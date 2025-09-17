import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';

const designations: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get('/', { schema: schema.GET_ALL }, handler.GET_ALL);

  fastify.post('/', { schema: schema.CREATE }, handler.CREATE);

  fastify.put('/', { schema: schema.UPDATE }, handler.UPDATE);

  fastify.delete('/', { schema: schema.DELETE }, handler.DELETE);
};

export default designations;

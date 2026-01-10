import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';

const getMasterCurrency: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get('/list', { schema: schema.GET_MASTER_CURRENCY }, handler.GET_MASTER_CURRENCY);
};

export default getMasterCurrency;

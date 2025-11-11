import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';

const getMasterGender: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get('/list', { schema: schema.GET_MASTER_GENDER }, handler.GET_MASTER_GENDER);

};

export default getMasterGender;

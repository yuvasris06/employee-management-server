import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';

const getMasterUserRoles: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get('/list', { schema: schema.GET_MASTER_USER_ROLES }, handler.GET_MASTER_USER_ROLES);

};

export default getMasterUserRoles;

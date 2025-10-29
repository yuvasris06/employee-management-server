import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';

const workspaces: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get('/list', { schema: schema.GET_EMPLOYEES }, handler.GET_EMPLOYEES);
  fastify.post('/create', { schema: schema.CREATE_EMPLOYEE }, handler.CREATE_EMPLOYEE);
};


export default workspaces;
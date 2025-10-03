import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';

const workspaces: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get(
    '/getLogo',
    { schema: schema.GET_LOGO },
    handler.GET_LOGO
  );
};

export default workspaces;

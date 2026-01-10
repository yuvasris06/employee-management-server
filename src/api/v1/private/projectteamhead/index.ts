import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';

const getProjectTeamHeads: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get('/list', { schema: schema.GET_PROJECT_TEAM_HEADS }, handler.GET_PROJECT_TEAM_HEADS);
};

export default getProjectTeamHeads;

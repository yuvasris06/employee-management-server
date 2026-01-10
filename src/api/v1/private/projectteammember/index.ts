import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';

const getProjectTeamMembers: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get(
    '/list',
    { schema: schema.GET_PROJECT_TEAM_MEMBERS },
    handler.GET_PROJECT_TEAM_MEMBERS
  );
};

export default getProjectTeamMembers;

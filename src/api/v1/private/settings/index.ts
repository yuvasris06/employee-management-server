import { FastifyPluginAsync } from 'fastify';

import departmentRoutes from './department';
import designationRoutes from './designation';

const settings: FastifyPluginAsync = async (fastify): Promise<void> => {
  // Register department routes
  await fastify.register(departmentRoutes, { prefix: '/department' });
  
  // Register designation routes
  await fastify.register(designationRoutes, { prefix: '/designation' });
};

export default settings;

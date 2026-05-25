import { FastifyInstance } from 'fastify';
import { GET_PROFILE } from './handlers/profile';

const employeeRoutes = async (fastify: FastifyInstance): Promise<void> => {
  fastify.get('/profile', GET_PROFILE);
};

export default employeeRoutes;

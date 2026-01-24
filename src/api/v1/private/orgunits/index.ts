import { FastifyPluginAsync } from 'fastify';
import schema from './schema';
import handler from './handlers';

const orgUnits: FastifyPluginAsync = async (fastify): Promise<void> => {
  // Static routes first (exact matches)
  fastify.get('/list', { schema: schema.GET_ORG_UNITS }, handler.GET_ORG_UNITS);
  fastify.get('/tree', { schema: schema.GET_ORG_UNIT_TREE }, handler.GET_ORG_UNIT_TREE);
  fastify.post('/create', { schema: schema.CREATE_ORG_UNIT }, handler.CREATE_ORG_UNIT);
  fastify.post(
    '/add-employee',
    { schema: schema.ADD_EMPLOYEE_TO_ORG_UNIT },
    handler.ADD_EMPLOYEE_TO_ORG_UNIT
  );
  fastify.delete(
    '/employee/:employeeId',
    { schema: schema.REMOVE_EMPLOYEE_FROM_ORG_STRUCTURE },
    handler.REMOVE_EMPLOYEE_FROM_ORG_STRUCTURE
  );

  // Generic routes (must come after specific routes)
  fastify.get('/:id', { schema: schema.VIEW_ORG_UNIT }, handler.VIEW_ORG_UNIT);
  fastify.put('/:id', { schema: schema.EDIT_ORG_UNIT }, handler.EDIT_ORG_UNIT);
};

export default orgUnits;

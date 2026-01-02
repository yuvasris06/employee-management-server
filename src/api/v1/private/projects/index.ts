import { FastifyPluginAsync } from 'fastify';

import schema from './schema';
import handler from './handlers';
import * as notesHandler from './notes/handlers';
import * as notesSchema from './notes/schema';
import * as tasksHandler from './tasks/handlers';
import * as tasksSchema from './tasks/schema';

const projects: FastifyPluginAsync = async (fastify): Promise<void> => {
  fastify.get('/list', { schema: schema.GET_PROJECTS }, handler.GET_PROJECTS);
  fastify.post('/create', { schema: schema.CREATE_PROJECT }, handler.CREATE_PROJECT);
  fastify.get('/:id', { schema: schema.VIEW_PROJECT }, handler.VIEW_PROJECT);
  fastify.put('/:id', { schema: schema.EDIT_PROJECT }, handler.EDIT_PROJECT);
  fastify.delete('/:id', { schema: schema.DELETE_PROJECT }, handler.DELETE_PROJECT);

  // Notes routes
  fastify.post('/:projectId/notes', { schema: notesSchema.CREATE_NOTE }, notesHandler.CREATE_NOTE);
  fastify.get('/:projectId/notes', { schema: notesSchema.GET_NOTES }, notesHandler.GET_NOTES);
  fastify.get('/:projectId/notes/:noteId', { schema: notesSchema.GET_NOTE }, notesHandler.GET_NOTE);
  fastify.put(
    '/:projectId/notes/:noteId',
    { schema: notesSchema.UPDATE_NOTE },
    notesHandler.UPDATE_NOTE
  );
  fastify.delete(
    '/:projectId/notes/:noteId',
    { schema: notesSchema.DELETE_NOTE },
    notesHandler.DELETE_NOTE
  );

  // Tasks routes
  fastify.post('/:projectId/tasks', { schema: tasksSchema.CREATE_TASK }, tasksHandler.CREATE_TASK);
  fastify.get('/:projectId/tasks', { schema: tasksSchema.GET_TASKS }, tasksHandler.GET_TASKS);
  fastify.get('/:projectId/tasks/:taskId', { schema: tasksSchema.GET_TASK }, tasksHandler.GET_TASK);
  fastify.put(
    '/:projectId/tasks/:taskId',
    { schema: tasksSchema.UPDATE_TASK },
    tasksHandler.UPDATE_TASK
  );
  fastify.delete(
    '/:projectId/tasks/:taskId',
    { schema: tasksSchema.DELETE_TASK },
    tasksHandler.DELETE_TASK
  );
};

export default projects;

import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { readdirSync } from 'fs';
import * as path from 'path';
import { AuthenticatedRequest } from '../../types/fastify';

const routesLoader = (
  fastify: FastifyInstance,
  sourceDir: string,
  basePrefix: string = '/api/v1'
) => {
  readdirSync(sourceDir, { withFileTypes: true })
    .filter((dirent: any) => dirent.isDirectory())
    .map((item: any) => item.name)
    .forEach(async (item: string) => {
      const modulePath = path.join(sourceDir, item);
      let route: any = await import(modulePath);
      fastify.register(route.default, { prefix: `${basePrefix}/${item}` });
    });
};

const routes = async (fastify: FastifyInstance) => {
  fastify.addHook('onRequest', async (request: AuthenticatedRequest) => {
    const authorizationHeader = request.headers.authorization;
    if (authorizationHeader) {
      try {
        const parts = authorizationHeader.split(' ');
        const tokenPrefix = parts[0];
        const splittoken = parts[1];

        if (!splittoken) {
          console.warn(
            '⚠️ Token not found in Authorization header. Format should be: "Bearer <token>"'
          );
          return;
        }

        if (tokenPrefix.toLowerCase() !== 'bearer') {
          console.warn('⚠️ Authorization header should start with "Bearer". Got:', tokenPrefix);
        }

        const decodedToken = fastify.jwt.decode(splittoken, {
          complete: false,
        });

        if (decodedToken) {
          request.decodedToken = decodedToken as any;
          // Debug log for announcements route
          if (request.url?.includes('/announcements')) {
            console.log('🔍 [GLOBAL HOOK] Token decoded for announcements:', {
              hasUserId: !!(decodedToken as any)?.userId,
              userId: (decodedToken as any)?.userId,
              keys: Object.keys(decodedToken as any),
              fullPayload: decodedToken,
            });
          }
        } else {
          console.warn(
            '⚠️ [GLOBAL HOOK] Token decode returned null/undefined. Token might be invalid or malformed.'
          );
          if (request.url?.includes('/announcements')) {
            console.warn(
              '⚠️ [GLOBAL HOOK] Announcements request - token decode failed. Token:',
              splittoken?.substring(0, 50) + '...'
            );
          }
        }
      } catch (error: any) {
        console.error('❌ Error decoding token:', error.message);
        // Don't throw - let individual routes handle auth
      }
    }
  });

  // Await route loading
  routesLoader(fastify, path.join(__dirname, 'public'), '/api/v1');

  // Register private routes with auth hook
  await fastify.register(async innerFastify => {
    innerFastify.addHook('onRequest', async (request: FastifyRequest, reply: FastifyReply) => {
      if (!request.headers.authorization) {
        reply.status(401).send({ message: 'Unauthorized' });
        return;
      }

      if (!request.headers?.['x-workspace-id']) {
        reply.status(401).send({ message: 'Workspace id not found' });
        return;
      }
    });

    routesLoader(innerFastify, path.join(__dirname, 'private'), '/api/v1/private');
  });
};

export default routes;

import { FastifyPluginAsync } from 'fastify';
import handler from './handlers';
import schema from './schema';

const authRoute: FastifyPluginAsync = async (fastify): Promise<void> => {
  //  Login
  fastify.post('/logIn', { schema: schema.SIGN_IN }, (request, reply) =>
    handler.signIn(request, reply, fastify)
  );
  //  SignUp
  fastify.post('/signUp', { schema: schema.SIGN_UP }, (request, reply) =>
    handler.signUp(request, reply, fastify)
  );

  // Email check
  fastify.post('/verifyEmail', { schema: schema.CHECK_EMAIL }, (request, reply) =>
    handler.verifyEmailHandler(request, reply)
  );

  // Forgot Password
  fastify.post('/forgot', { schema: schema.FORGOT_PASSWORD }, (request, reply) =>
    handler.forgot(request, reply, fastify)
  );

  // Reset Password
  fastify.post('/reset', { schema: schema.RESET_PASSWORD }, (request, reply) =>
    handler.reset(request, reply, fastify)
  );
};


  

export default authRoute;

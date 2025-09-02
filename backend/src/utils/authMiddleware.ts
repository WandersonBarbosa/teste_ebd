import type { FastifyRequest, FastifyReply, FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';
import { AuthUtils, type JWTPayload } from '../utils/auth.js';

declare module 'fastify' {
  interface FastifyRequest {
    user: JWTPayload;
  }
}

async function authPlugin(fastify: FastifyInstance) {
  fastify.decorate('authenticate', async function (request: FastifyRequest, reply: FastifyReply) {
    try {
      const authorization = request.headers.authorization;
      
      if (!authorization) {
        reply.status(401).send({
          success: false,
          message: 'Token de acesso requerido',
        });
        return;
      }

      const token = authorization.replace('Bearer ', '');
      
      if (!token) {
        reply.status(401).send({
          success: false,
          message: 'Token de acesso inválido',
        });
        return;
      }

      const decoded = AuthUtils.verifyToken(token);
      request.user = decoded;
    } catch (error) {
      reply.status(401).send({
        success: false,
        message: 'Token de acesso inválido',
      });
    }
  });

  fastify.decorate('authorize', function (roles: string[]) {
    return async function (request: FastifyRequest, reply: FastifyReply) {
      if (!request.user) {
        reply.status(401).send({
          success: false,
          message: 'Usuário não autenticado',
        });
        return;
      }

      if (!roles.includes(request.user.role)) {
        reply.status(403).send({
          success: false,
          message: 'Acesso negado',
        });
        return;
      }
    };
  });
}

export default fp(authPlugin);
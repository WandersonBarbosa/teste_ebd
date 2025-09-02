import type { FastifyInstance } from 'fastify';
import { AuthService } from '../services/authService.js';
import { createUserSchema, loginSchema } from '../types/schemas.js';

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: any;
    authorize: any;
  }
  interface FastifyRequest {
    user: any;
  }
}

export async function authRoutes(fastify: FastifyInstance) {
  // Registro de usuário
  fastify.post('/register', {
    schema: {
      body: createUserSchema,
      response: {
        201: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: {
              type: 'object',
              properties: {
                user: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    name: { type: 'string' },
                    email: { type: 'string' },
                    phone: { type: 'string' },
                    role: { type: 'string' },
                    active: { type: 'boolean' },
                    createdAt: { type: 'string' },
                  },
                },
                token: { type: 'string' },
                refreshToken: { type: 'string' },
              },
            },
          },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const result = await AuthService.register(request.body);
      
      reply.status(201).send({
        success: true,
        message: 'Usuário criado com sucesso',
        data: result,
      });
    } catch (error) {
      reply.status(400).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Login
  fastify.post('/login', {
    schema: {
      body: loginSchema,
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: {
              type: 'object',
              properties: {
                user: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    name: { type: 'string' },
                    email: { type: 'string' },
                    phone: { type: 'string' },
                    role: { type: 'string' },
                    active: { type: 'boolean' },
                    createdAt: { type: 'string' },
                  },
                },
                token: { type: 'string' },
                refreshToken: { type: 'string' },
              },
            },
          },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const result = await AuthService.login(request.body);
      
      reply.send({
        success: true,
        message: 'Login realizado com sucesso',
        data: result,
      });
    } catch (error) {
      reply.status(401).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Refresh token
  fastify.post('/refresh', {
    schema: {
      body: {
        type: 'object',
        properties: {
          refreshToken: { type: 'string' },
        },
        required: ['refreshToken'],
      },
    },
  }, async (request, reply) => {
    try {
      const { refreshToken } = request.body as { refreshToken: string };
      const result = await AuthService.refreshToken(refreshToken);
      
      reply.send({
        success: true,
        message: 'Token renovado com sucesso',
        data: result,
      });
    } catch (error) {
      reply.status(401).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Verificar token / Get current user
  fastify.get('/me', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const user = await AuthService.getUserById(request.user.userId);
      
      reply.send({
        success: true,
        message: 'Usuário encontrado',
        data: { user },
      });
    } catch (error) {
      reply.status(404).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });
}
import type { FastifyInstance } from 'fastify';
import { ClassService } from '../services/classService.js';
import { createClassSchema, updateClassSchema, paginationSchema } from '../types/schemas.js';

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: any;
    authorize: any;
  }
  interface FastifyRequest {
    user: any;
  }
}

export async function classRoutes(fastify: FastifyInstance) {
  // Listar turmas
  fastify.get('/', {
    preHandler: [fastify.authenticate],
    schema: {
      querystring: paginationSchema,
    },
  }, async (request, reply) => {
    try {
      const classes = await ClassService.getClasses(request.query);
      
      reply.send({
        success: true,
        message: 'Turmas encontradas',
        data: classes,
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Buscar turma por ID
  fastify.get('/:id', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const classData = await ClassService.getClassById(id);
      
      reply.send({
        success: true,
        message: 'Turma encontrada',
        data: classData,
      });
    } catch (error) {
      reply.status(404).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Criar turma
  fastify.post('/', {
    preHandler: [fastify.authenticate, fastify.authorize(['admin', 'secretary'])],
    schema: {
      body: createClassSchema,
    },
  }, async (request, reply) => {
    try {
      const classData = await ClassService.createClass(request.body, request.user.userId);
      
      reply.status(201).send({
        success: true,
        message: 'Turma criada com sucesso',
        data: classData,
      });
    } catch (error) {
      reply.status(400).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Atualizar turma
  fastify.put('/:id', {
    preHandler: [fastify.authenticate, fastify.authorize(['admin', 'secretary'])],
    schema: {
      body: updateClassSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const classData = await ClassService.updateClass(id, request.body);
      
      reply.send({
        success: true,
        message: 'Turma atualizada com sucesso',
        data: classData,
      });
    } catch (error) {
      reply.status(400).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Remover turma
  fastify.delete('/:id', {
    preHandler: [fastify.authenticate, fastify.authorize(['admin', 'secretary'])],
  }, async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const result = await ClassService.deleteClass(id);
      
      reply.send({
        success: true,
        message: result.message,
      });
    } catch (error) {
      reply.status(400).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Buscar turmas por professor
  fastify.get('/teacher/:teacherId', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const { teacherId } = request.params as { teacherId: string };
      
      // Professores só podem ver suas próprias turmas, secretárias e admins podem ver qualquer turma
      if (request.user.role === 'teacher' && request.user.userId !== teacherId) {
        return reply.status(403).send({
          success: false,
          message: 'Acesso negado',
        });
      }

      const classes = await ClassService.getClassesByTeacher(teacherId);
      
      reply.send({
        success: true,
        message: 'Turmas encontradas',
        data: classes,
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Buscar turmas do professor logado
  fastify.get('/my/classes', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const classes = await ClassService.getClassesByTeacher(request.user.userId);
      
      reply.send({
        success: true,
        message: 'Suas turmas encontradas',
        data: classes,
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });
}
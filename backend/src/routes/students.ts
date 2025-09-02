import type { FastifyInstance } from 'fastify';
import { StudentService } from '../services/studentService.js';
import { createStudentSchema, updateStudentSchema, studentFilterSchema } from '../types/schemas.js';

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: any;
    authorize: any;
  }
  interface FastifyRequest {
    user: any;
  }
}

export async function studentRoutes(fastify: FastifyInstance) {
  // Listar alunos
  fastify.get('/', {
    preHandler: [fastify.authenticate],
    schema: {
      querystring: studentFilterSchema,
    },
  }, async (request, reply) => {
    try {
      const students = await StudentService.getStudents(request.query);
      
      reply.send({
        success: true,
        message: 'Alunos encontrados',
        data: students,
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Buscar aluno por ID
  fastify.get('/:id', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const student = await StudentService.getStudentById(id);
      
      reply.send({
        success: true,
        message: 'Aluno encontrado',
        data: student,
      });
    } catch (error) {
      reply.status(404).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Criar aluno
  fastify.post('/', {
    preHandler: [fastify.authenticate],
    schema: {
      body: createStudentSchema,
    },
  }, async (request, reply) => {
    try {
      const student = await StudentService.createStudent(request.body);
      
      reply.status(201).send({
        success: true,
        message: 'Aluno criado com sucesso',
        data: student,
      });
    } catch (error) {
      reply.status(400).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Atualizar aluno
  fastify.put('/:id', {
    preHandler: [fastify.authenticate],
    schema: {
      body: updateStudentSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const student = await StudentService.updateStudent(id, request.body);
      
      reply.send({
        success: true,
        message: 'Aluno atualizado com sucesso',
        data: student,
      });
    } catch (error) {
      reply.status(400).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Remover aluno
  fastify.delete('/:id', {
    preHandler: [fastify.authenticate, fastify.authorize(['admin', 'secretary'])],
  }, async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const result = await StudentService.deleteStudent(id);
      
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

  // Buscar alunos por turma
  fastify.get('/class/:classId', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const { classId } = request.params as { classId: string };
      const students = await StudentService.getStudentsByClass(classId);
      
      reply.send({
        success: true,
        message: 'Alunos da turma encontrados',
        data: students,
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Ranking de pontos
  fastify.get('/ranking/points', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const { limit } = request.query as { limit?: string };
      const topStudents = await StudentService.getTopStudentsByPoints(
        limit ? parseInt(limit) : 10
      );
      
      reply.send({
        success: true,
        message: 'Ranking de pontos encontrado',
        data: topStudents,
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Aniversariantes do mês
  fastify.get('/birthdays/month', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const birthdays = await StudentService.getBirthdaysThisMonth();
      
      reply.send({
        success: true,
        message: 'Aniversariantes do mês encontrados',
        data: birthdays,
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Atualizar pontos do aluno
  fastify.patch('/:id/points', {
    preHandler: [fastify.authenticate, fastify.authorize(['admin', 'secretary'])],
    schema: {
      body: {
        type: 'object',
        properties: {
          points: { type: 'number' },
        },
        required: ['points'],
      },
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const { points } = request.body as { points: number };
      
      const student = await StudentService.updateStudentPoints(id, points);
      
      reply.send({
        success: true,
        message: 'Pontos do aluno atualizados com sucesso',
        data: student,
      });
    } catch (error) {
      reply.status(400).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });
}
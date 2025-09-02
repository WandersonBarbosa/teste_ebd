import type { FastifyInstance } from 'fastify';
import { AttendanceService } from '../services/attendanceService.js';
import { createAttendanceSchema, attendanceFilterSchema } from '../types/schemas.js';

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: any;
    authorize: any;
    io: any;
  }
  interface FastifyRequest {
    user: any;
  }
}

export async function attendanceRoutes(fastify: FastifyInstance) {
  // Listar frequências
  fastify.get('/', {
    preHandler: [fastify.authenticate],
    schema: {
      querystring: attendanceFilterSchema,
    },
  }, async (request, reply) => {
    try {
      const attendances = await AttendanceService.getAttendances(request.query);
      
      reply.send({
        success: true,
        message: 'Frequências encontradas',
        data: attendances,
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Buscar frequência por ID
  fastify.get('/:id', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const attendance = await AttendanceService.getAttendanceById(id);
      
      reply.send({
        success: true,
        message: 'Frequência encontrada',
        data: attendance,
      });
    } catch (error) {
      reply.status(404).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Criar frequência
  fastify.post('/', {
    preHandler: [fastify.authenticate],
    schema: {
      body: createAttendanceSchema,
    },
  }, async (request, reply) => {
    try {
      const attendance = await AttendanceService.createAttendance(
        request.body,
        request.user.userId
      );
      
      // Emitir evento em tempo real
      fastify.io.emit('attendance:submitted', {
        classId: request.body.classId,
        date: request.body.attendanceDate,
        totals: {
          students: attendance.totalStudents,
          bibles: attendance.totalBibles,
          magazines: attendance.totalMagazines,
          visitors: attendance.totalVisitors,
          offering: attendance.offeringAmount,
        },
      });
      
      reply.status(201).send({
        success: true,
        message: 'Frequência registrada com sucesso',
        data: attendance,
      });
    } catch (error) {
      reply.status(400).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Atualizar frequência
  fastify.put('/:id', {
    preHandler: [fastify.authenticate],
    schema: {
      body: {
        type: 'object',
        properties: {
          totalVisitors: { type: 'number', minimum: 0 },
          offeringAmount: { type: 'number', minimum: 0 },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const attendance = await AttendanceService.updateAttendance(id, request.body);
      
      reply.send({
        success: true,
        message: 'Frequência atualizada com sucesso',
        data: attendance,
      });
    } catch (error) {
      reply.status(400).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Buscar frequências por turma
  fastify.get('/class/:classId', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const { classId } = request.params as { classId: string };
      const { limit } = request.query as { limit?: string };
      
      const attendances = await AttendanceService.getAttendanceByClass(
        classId,
        limit ? parseInt(limit) : 10
      );
      
      reply.send({
        success: true,
        message: 'Frequências da turma encontradas',
        data: attendances,
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Buscar histórico de frequência do aluno
  fastify.get('/student/:studentId', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const { studentId } = request.params as { studentId: string };
      const { limit } = request.query as { limit?: string };
      
      const attendanceHistory = await AttendanceService.getStudentAttendanceHistory(
        studentId,
        limit ? parseInt(limit) : 10
      );
      
      reply.send({
        success: true,
        message: 'Histórico de frequência do aluno encontrado',
        data: attendanceHistory,
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });

  // Estatísticas de frequência
  fastify.get('/stats/summary', {
    preHandler: [fastify.authenticate],
    schema: {
      querystring: {
        type: 'object',
        properties: {
          classId: { type: 'string' },
          startDate: { type: 'string', format: 'date' },
          endDate: { type: 'string', format: 'date' },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const { classId, startDate, endDate } = request.query as {
        classId?: string;
        startDate?: string;
        endDate?: string;
      };
      
      const stats = await AttendanceService.getAttendanceStats(classId, startDate, endDate);
      
      reply.send({
        success: true,
        message: 'Estatísticas de frequência encontradas',
        data: stats,
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        message: error instanceof Error ? error.message : 'Erro interno do servidor',
      });
    }
  });
}
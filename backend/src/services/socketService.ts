import type { FastifyInstance } from 'fastify';
import type { Server as SocketIOServer } from 'socket.io';
import { AuthUtils } from '../utils/auth.js';

declare module 'fastify' {
  interface FastifyInstance {
    io: SocketIOServer;
  }
}

export interface SocketData {
  userId: string;
  userRole: string;
  userEmail: string;
}

export async function setupSocketIO(fastify: FastifyInstance) {
  // Middleware de autenticação para Socket.IO
  fastify.io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    
    if (!token) {
      return next(new Error('Token de acesso requerido'));
    }

    try {
      const decoded = AuthUtils.verifyToken(token);
      socket.data = {
        userId: decoded.userId,
        userRole: decoded.role,
        userEmail: decoded.email,
      } as SocketData;
      next();
    } catch (error) {
      next(new Error('Token inválido'));
    }
  });

  // Eventos de conexão
  fastify.io.on('connection', (socket) => {
    const userData = socket.data as SocketData;
    
    console.log(`Usuário conectado: ${userData.userEmail} (${userData.userRole})`);

    // Adicionar o usuário a salas baseadas no seu papel
    if (userData.userRole === 'secretary' || userData.userRole === 'admin') {
      socket.join('secretaries');
      socket.join('admin-panel');
    }
    
    if (userData.userRole === 'teacher') {
      socket.join(`teacher-${userData.userId}`);
    }

    // Evento: Solicitar estatísticas em tempo real
    socket.on('request:dashboard-stats', async () => {
      try {
        // Emitir estatísticas atualizadas
        socket.emit('dashboard:stats-updated', {
          timestamp: new Date().toISOString(),
          // Aqui você pode buscar estatísticas em tempo real do banco
        });
      } catch (error) {
        socket.emit('error', { message: 'Erro ao buscar estatísticas' });
      }
    });

    // Evento: Professor iniciou a aula
    socket.on('class:started', (data: { classId: string; lessonTitle: string }) => {
      socket.to('secretaries').emit('class:activity', {
        type: 'class_started',
        classId: data.classId,
        lessonTitle: data.lessonTitle,
        teacherId: userData.userId,
        timestamp: new Date().toISOString(),
      });
    });

    // Evento: Frequência sendo tomada (em tempo real)
    socket.on('attendance:taking', (data: { classId: string; present: number; total: number }) => {
      socket.to('secretaries').emit('attendance:live-update', {
        classId: data.classId,
        present: data.present,
        total: data.total,
        teacherId: userData.userId,
        timestamp: new Date().toISOString(),
      });
    });

    // Evento: Novo aluno adicionado
    socket.on('student:added', (data: { studentId: string; classId: string; studentName: string }) => {
      // Notificar secretárias
      socket.to('secretaries').emit('student:new', {
        studentId: data.studentId,
        classId: data.classId,
        studentName: data.studentName,
        addedBy: userData.userId,
        timestamp: new Date().toISOString(),
      });
    });

    // Evento: Pontos atualizados
    socket.on('points:updated', (data: { studentId: string; newTotal: number; change: number }) => {
      // Notificar todos os usuários relevantes
      fastify.io.emit('points:live-update', {
        studentId: data.studentId,
        newTotal: data.newTotal,
        change: data.change,
        updatedBy: userData.userId,
        timestamp: new Date().toISOString(),
      });
    });

    // Evento: Relatório gerado
    socket.on('report:generated', (data: { reportType: string; classId?: string }) => {
      socket.to('secretaries').emit('report:ready', {
        reportType: data.reportType,
        classId: data.classId,
        generatedBy: userData.userId,
        timestamp: new Date().toISOString(),
      });
    });

    // Evento: Status de usuário online
    socket.on('user:online', () => {
      socket.to('secretaries').emit('user:status', {
        userId: userData.userId,
        email: userData.userEmail,
        role: userData.userRole,
        status: 'online',
        timestamp: new Date().toISOString(),
      });
    });

    // Eventos de desconexão
    socket.on('disconnect', () => {
      console.log(`Usuário desconectado: ${userData.userEmail}`);
      
      socket.to('secretaries').emit('user:status', {
        userId: userData.userId,
        email: userData.userEmail,
        role: userData.userRole,
        status: 'offline',
        timestamp: new Date().toISOString(),
      });
    });

    // Evento de erro
    socket.on('error', (error) => {
      console.error('Erro no socket:', error);
      socket.emit('error', { message: 'Erro de conexão' });
    });
  });

  // Evento global: Broadcast de notificações
  fastify.addHook('onReady', () => {
    // Timer para envio de estatísticas a cada 30 segundos para usuários conectados
    setInterval(() => {
      fastify.io.to('secretaries').emit('dashboard:auto-refresh', {
        timestamp: new Date().toISOString(),
        message: 'Atualizando dados automaticamente...',
      });
    }, 30000);
  });
}
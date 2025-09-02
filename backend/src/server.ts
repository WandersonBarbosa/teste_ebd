import Fastify from 'fastify';
import cors from '@fastify/cors';
import socketio from '@fastify/socket.io';
import 'dotenv/config';

// Import routes
import { authRoutes } from './routes/auth.js';
import { classRoutes } from './routes/classes.js';
import { studentRoutes } from './routes/students.js';
import { attendanceRoutes } from './routes/attendance.js';

// Import middleware and services
import authMiddleware from './utils/authMiddleware.js';
import { setupSocketIO } from './services/socketService.js';

const fastify = Fastify({
  logger: {
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  },
});

// Register plugins
await fastify.register(cors, {
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://your-frontend-domain.com', 'https://your-mobile-domain.com'] 
    : true,
  credentials: true,
});

await fastify.register(socketio, {
  cors: {
    origin: process.env.NODE_ENV === 'production' 
      ? ['https://your-frontend-domain.com', 'https://your-mobile-domain.com'] 
      : true,
    credentials: true,
  },
});

await fastify.register(authMiddleware);

// Register routes
await fastify.register(authRoutes, { prefix: '/api/auth' });
await fastify.register(classRoutes, { prefix: '/api/classes' });
await fastify.register(studentRoutes, { prefix: '/api/students' });
await fastify.register(attendanceRoutes, { prefix: '/api/attendance' });

// Setup Socket.IO
await setupSocketIO(fastify);

// Health check endpoint
fastify.get('/health', async (request, reply) => {
  return { 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  };
});

// Root endpoint
fastify.get('/', async (request, reply) => {
  return { 
    message: 'EBD Management System API',
    version: '1.0.0',
    documentation: '/docs',
  };
});

// Error handler
fastify.setErrorHandler((error, request, reply) => {
  fastify.log.error(error);
  
  if (error.validation) {
    reply.status(400).send({
      success: false,
      message: 'Dados inválidos',
      errors: error.validation,
    });
    return;
  }

  const statusCode = error.statusCode || 500;
  
  reply.status(statusCode).send({
    success: false,
    message: error.message || 'Erro interno do servidor',
  });
});

// 404 handler
fastify.setNotFoundHandler((request, reply) => {
  reply.status(404).send({
    success: false,
    message: 'Endpoint não encontrado',
  });
});

// Start server
const start = async () => {
  try {
    const port = parseInt(process.env.PORT || '3000');
    const host = process.env.HOST || '0.0.0.0';
    
    await fastify.listen({ port, host });
    
    console.log(`\\n🚀 EBD Management System API`);
    console.log(`📱 Server running at: http://${host}:${port}`);
    console.log(`⚡ Socket.IO enabled for real-time features`);
    console.log(`🗄️  Database: ${process.env.DATABASE_URL ? 'Connected' : 'Not configured'}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`\\n📚 Available endpoints:`);
    console.log(`   GET  /health - Health check`);
    console.log(`   POST /api/auth/login - User login`);
    console.log(`   POST /api/auth/register - User registration`);
    console.log(`   GET  /api/classes - List classes`);
    console.log(`   GET  /api/students - List students`);
    console.log(`   GET  /api/attendance - List attendance records`);
    console.log(`\\n🔧 Use the frontend and mobile apps to interact with the API\\n`);
    
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
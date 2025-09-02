import { z } from 'zod';

// User schemas
export const userRoleSchema = z.enum(['admin', 'secretary', 'teacher']);

export const createUserSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  email: z.string().email('Email inválido'),
  phone: z.string().optional(),
  role: userRoleSchema.default('teacher'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
});

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Senha é obrigatória'),
});

export const updateUserSchema = createUserSchema.partial().omit({ password: true });

// Class schemas
export const createClassSchema = z.object({
  name: z.string().min(1, 'Nome da turma é obrigatório'),
  description: z.string().optional(),
  teacherId: z.string().uuid('ID do professor inválido'),
});

export const updateClassSchema = createClassSchema.partial();

// Student schemas
export const createStudentSchema = z.object({
  name: z.string().min(1, 'Nome do aluno é obrigatório'),
  phone: z.string().optional(),
  birthDate: z.string().date('Data de nascimento inválida').optional(),
  classId: z.string().uuid('ID da turma inválido'),
});

export const updateStudentSchema = createStudentSchema.partial();

// Attendance schemas
export const attendanceItemSchema = z.object({
  studentId: z.string().uuid('ID do aluno inválido'),
  present: z.boolean().default(false),
  hasBible: z.boolean().default(false),
  hasMagazine: z.boolean().default(false),
});

export const createAttendanceSchema = z.object({
  classId: z.string().uuid('ID da turma inválido'),
  attendanceDate: z.string().date('Data da frequência inválida'),
  totalVisitors: z.number().int().min(0).default(0),
  offeringAmount: z.number().min(0).default(0),
  students: z.array(attendanceItemSchema),
});

// Class history schemas
export const createClassHistorySchema = z.object({
  classId: z.string().uuid('ID da turma inválido'),
  lessonTitle: z.string().min(1, 'Título da aula é obrigatório'),
  lessonContent: z.string().optional(),
  lessonDate: z.string().date('Data da aula inválida'),
});

// Visitor schemas
export const createVisitorSchema = z.object({
  name: z.string().min(1, 'Nome do visitante é obrigatório'),
  phone: z.string().optional(),
  classId: z.string().uuid('ID da turma inválido'),
  visitDate: z.string().date('Data da visita inválida'),
  notes: z.string().optional(),
});

// Query schemas
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const attendanceFilterSchema = z.object({
  classId: z.string().uuid().optional(),
  startDate: z.string().date().optional(),
  endDate: z.string().date().optional(),
  ...paginationSchema.shape,
});

export const studentFilterSchema = z.object({
  classId: z.string().uuid().optional(),
  active: z.coerce.boolean().optional(),
  ...paginationSchema.shape,
});

// Export types
export type CreateUser = z.infer<typeof createUserSchema>;
export type Login = z.infer<typeof loginSchema>;
export type UpdateUser = z.infer<typeof updateUserSchema>;
export type CreateClass = z.infer<typeof createClassSchema>;
export type UpdateClass = z.infer<typeof updateClassSchema>;
export type CreateStudent = z.infer<typeof createStudentSchema>;
export type UpdateStudent = z.infer<typeof updateStudentSchema>;
export type AttendanceItem = z.infer<typeof attendanceItemSchema>;
export type CreateAttendance = z.infer<typeof createAttendanceSchema>;
export type CreateClassHistory = z.infer<typeof createClassHistorySchema>;
export type CreateVisitor = z.infer<typeof createVisitorSchema>;
export type PaginationQuery = z.infer<typeof paginationSchema>;
export type AttendanceFilter = z.infer<typeof attendanceFilterSchema>;
export type StudentFilter = z.infer<typeof studentFilterSchema>;
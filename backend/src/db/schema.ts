import { pgTable, uuid, varchar, text, timestamp, boolean, integer, decimal, date, pgEnum } from 'drizzle-orm/pg-core';
import { randomUUID } from 'crypto';

// Enums
export const userRoleEnum = pgEnum('user_role', ['admin', 'secretary', 'teacher']);

// Users table - Para professores, secretárias e administradores
export const users = pgTable('users', {
  id: uuid('id').primaryKey().$defaultFn(() => randomUUID()),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  phone: varchar('phone', { length: 20 }),
  role: userRoleEnum('role').notNull().default('teacher'),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Classes table - Turmas
export const classes = pgTable('classes', {
  id: uuid('id').primaryKey().$defaultFn(() => randomUUID()),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  teacherId: uuid('teacher_id').references(() => users.id).notNull(),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Students table - Alunos
export const students = pgTable('students', {
  id: uuid('id').primaryKey().$defaultFn(() => randomUUID()),
  name: varchar('name', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 20 }),
  birthDate: date('birth_date'),
  classId: uuid('class_id').references(() => classes.id).notNull(),
  totalPoints: integer('total_points').notNull().default(0),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Attendance table - Registro de frequência por aula
export const attendance = pgTable('attendance', {
  id: uuid('id').primaryKey().$defaultFn(() => randomUUID()),
  classId: uuid('class_id').references(() => classes.id).notNull(),
  attendanceDate: date('attendance_date').notNull(),
  createdBy: uuid('created_by').references(() => users.id).notNull(),
  totalStudents: integer('total_students').notNull().default(0),
  totalBibles: integer('total_bibles').notNull().default(0),
  totalMagazines: integer('total_magazines').notNull().default(0),
  totalVisitors: integer('total_visitors').notNull().default(0),
  offeringAmount: decimal('offering_amount', { precision: 10, scale: 2 }).default('0.00'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Attendance items table - Registro individual de cada aluno
export const attendanceItems = pgTable('attendance_items', {
  id: uuid('id').primaryKey().$defaultFn(() => randomUUID()),
  attendanceId: uuid('attendance_id').references(() => attendance.id).notNull(),
  studentId: uuid('student_id').references(() => students.id).notNull(),
  present: boolean('present').notNull().default(false),
  hasBible: boolean('has_bible').notNull().default(false),
  hasMagazine: boolean('has_magazine').notNull().default(false),
  pointsEarned: integer('points_earned').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Class history table - Histórico das aulas
export const classHistory = pgTable('class_history', {
  id: uuid('id').primaryKey().$defaultFn(() => randomUUID()),
  classId: uuid('class_id').references(() => classes.id).notNull(),
  lessonTitle: varchar('lesson_title', { length: 255 }).notNull(),
  lessonContent: text('lesson_content'),
  lessonDate: date('lesson_date').notNull(),
  teacherId: uuid('teacher_id').references(() => users.id).notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Visitors table - Registro de visitantes
export const visitors = pgTable('visitors', {
  id: uuid('id').primaryKey().$defaultFn(() => randomUUID()),
  name: varchar('name', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 20 }),
  classId: uuid('class_id').references(() => classes.id).notNull(),
  visitDate: date('visit_date').notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Export all tables
export const schema = {
  users,
  classes,
  students,
  attendance,
  attendanceItems,
  classHistory,
  visitors,
};
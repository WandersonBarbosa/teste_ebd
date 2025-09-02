import { eq, and, desc, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { students, classes, users } from '../db/schema.js';
import type { CreateStudent, UpdateStudent, StudentFilter } from '../types/schemas.js';

export class StudentService {
  static async createStudent(studentData: CreateStudent) {
    // Verificar se a turma existe
    const [classExists] = await db.select().from(classes)
      .where(and(eq(classes.id, studentData.classId), eq(classes.active, true)))
      .limit(1);

    if (!classExists) {
      throw new Error('Turma não encontrada');
    }

    const [newStudent] = await db.insert(students).values({
      name: studentData.name,
      phone: studentData.phone,
      birthDate: studentData.birthDate,
      classId: studentData.classId,
    }).returning();

    return this.getStudentById(newStudent.id);
  }

  static async getStudents(filter: StudentFilter) {
    const { page, limit, classId, active } = filter;
    const offset = (page - 1) * limit;

    let query = db
      .select({
        id: students.id,
        name: students.name,
        phone: students.phone,
        birthDate: students.birthDate,
        totalPoints: students.totalPoints,
        active: students.active,
        classId: students.classId,
        className: classes.name,
        teacherName: users.name,
        createdAt: students.createdAt,
        updatedAt: students.updatedAt,
      })
      .from(students)
      .leftJoin(classes, eq(students.classId, classes.id))
      .leftJoin(users, eq(classes.teacherId, users.id));

    const conditions = [];

    if (classId) {
      conditions.push(eq(students.classId, classId));
    }

    if (active !== undefined) {
      conditions.push(eq(students.active, active));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const studentsData = await query
      .orderBy(desc(students.totalPoints), students.name)
      .limit(limit)
      .offset(offset);

    return studentsData;
  }

  static async getStudentById(id: string) {
    const [studentData] = await db
      .select({
        id: students.id,
        name: students.name,
        phone: students.phone,
        birthDate: students.birthDate,
        totalPoints: students.totalPoints,
        active: students.active,
        classId: students.classId,
        className: classes.name,
        teacherId: classes.teacherId,
        teacherName: users.name,
        teacherEmail: users.email,
        createdAt: students.createdAt,
        updatedAt: students.updatedAt,
      })
      .from(students)
      .leftJoin(classes, eq(students.classId, classes.id))
      .leftJoin(users, eq(classes.teacherId, users.id))
      .where(eq(students.id, id))
      .limit(1);

    if (!studentData) {
      throw new Error('Aluno não encontrado');
    }

    return studentData;
  }

  static async updateStudent(id: string, studentData: UpdateStudent) {
    const [existingStudent] = await db.select().from(students).where(eq(students.id, id)).limit(1);
    
    if (!existingStudent) {
      throw new Error('Aluno não encontrado');
    }

    // Se está alterando a turma, verificar se existe
    if (studentData.classId) {
      const [classExists] = await db.select().from(classes)
        .where(and(eq(classes.id, studentData.classId), eq(classes.active, true)))
        .limit(1);

      if (!classExists) {
        throw new Error('Turma não encontrada');
      }
    }

    await db.update(students)
      .set({
        ...studentData,
        updatedAt: new Date(),
      })
      .where(eq(students.id, id));

    return this.getStudentById(id);
  }

  static async deleteStudent(id: string) {
    const [existingStudent] = await db.select().from(students).where(eq(students.id, id)).limit(1);
    
    if (!existingStudent) {
      throw new Error('Aluno não encontrado');
    }

    // Soft delete - marca como inativo
    await db.update(students)
      .set({
        active: false,
        updatedAt: new Date(),
      })
      .where(eq(students.id, id));

    return { message: 'Aluno removido com sucesso' };
  }

  static async updateStudentPoints(studentId: string, points: number) {
    await db.update(students)
      .set({
        totalPoints: sql`${students.totalPoints} + ${points}`,
        updatedAt: new Date(),
      })
      .where(eq(students.id, studentId));

    return this.getStudentById(studentId);
  }

  static async getStudentsByClass(classId: string) {
    const studentsData = await db
      .select({
        id: students.id,
        name: students.name,
        phone: students.phone,
        birthDate: students.birthDate,
        totalPoints: students.totalPoints,
        active: students.active,
        createdAt: students.createdAt,
      })
      .from(students)
      .where(and(eq(students.classId, classId), eq(students.active, true)))
      .orderBy(students.name);

    return studentsData;
  }

  static async getTopStudentsByPoints(limit: number = 10) {
    const topStudents = await db
      .select({
        id: students.id,
        name: students.name,
        totalPoints: students.totalPoints,
        className: classes.name,
        teacherName: users.name,
      })
      .from(students)
      .leftJoin(classes, eq(students.classId, classes.id))
      .leftJoin(users, eq(classes.teacherId, users.id))
      .where(eq(students.active, true))
      .orderBy(desc(students.totalPoints))
      .limit(limit);

    return topStudents;
  }

  static async getBirthdaysThisMonth() {
    const currentMonth = new Date().getMonth() + 1;
    
    const birthdays = await db
      .select({
        id: students.id,
        name: students.name,
        phone: students.phone,
        birthDate: students.birthDate,
        className: classes.name,
        teacherName: users.name,
        teacherPhone: users.phone,
      })
      .from(students)
      .leftJoin(classes, eq(students.classId, classes.id))
      .leftJoin(users, eq(classes.teacherId, users.id))
      .where(
        and(
          eq(students.active, true),
          sql`EXTRACT(MONTH FROM ${students.birthDate}) = ${currentMonth}`
        )
      )
      .orderBy(sql`EXTRACT(DAY FROM ${students.birthDate})`);

    return birthdays;
  }
}
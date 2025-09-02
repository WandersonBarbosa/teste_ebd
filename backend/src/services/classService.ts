import { eq, and, desc } from 'drizzle-orm';
import { db } from '../db/index.js';
import { classes, users, students } from '../db/schema.js';
import type { CreateClass, UpdateClass, PaginationQuery } from '../types/schemas.js';

export class ClassService {
  static async createClass(classData: CreateClass, createdBy: string) {
    // Verificar se o professor existe
    const [teacher] = await db.select().from(users)
      .where(and(eq(users.id, classData.teacherId), eq(users.active, true)))
      .limit(1);

    if (!teacher) {
      throw new Error('Professor não encontrado');
    }

    const [newClass] = await db.insert(classes).values({
      name: classData.name,
      description: classData.description,
      teacherId: classData.teacherId,
    }).returning();

    return this.getClassById(newClass.id);
  }

  static async getClasses(query: PaginationQuery) {
    const { page, limit } = query;
    const offset = (page - 1) * limit;

    const classesData = await db
      .select({
        id: classes.id,
        name: classes.name,
        description: classes.description,
        teacherId: classes.teacherId,
        teacherName: users.name,
        teacherEmail: users.email,
        active: classes.active,
        createdAt: classes.createdAt,
        updatedAt: classes.updatedAt,
      })
      .from(classes)
      .leftJoin(users, eq(classes.teacherId, users.id))
      .where(eq(classes.active, true))
      .orderBy(desc(classes.createdAt))
      .limit(limit)
      .offset(offset);

    // Buscar contagem de alunos para cada turma
    const classesWithStudentCount = await Promise.all(
      classesData.map(async (classItem) => {
        const [{ count }] = await db
          .select({ count: students.id })
          .from(students)
          .where(and(eq(students.classId, classItem.id), eq(students.active, true)));

        return {
          ...classItem,
          studentCount: count || 0,
        };
      })
    );

    return classesWithStudentCount;
  }

  static async getClassById(id: string) {
    const [classData] = await db
      .select({
        id: classes.id,
        name: classes.name,
        description: classes.description,
        teacherId: classes.teacherId,
        teacherName: users.name,
        teacherEmail: users.email,
        teacherPhone: users.phone,
        active: classes.active,
        createdAt: classes.createdAt,
        updatedAt: classes.updatedAt,
      })
      .from(classes)
      .leftJoin(users, eq(classes.teacherId, users.id))
      .where(eq(classes.id, id))
      .limit(1);

    if (!classData) {
      throw new Error('Turma não encontrada');
    }

    // Buscar alunos da turma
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
      .where(and(eq(students.classId, id), eq(students.active, true)))
      .orderBy(students.name);

    return {
      ...classData,
      students: studentsData,
    };
  }

  static async updateClass(id: string, classData: UpdateClass) {
    // Verificar se a turma existe
    const [existingClass] = await db.select().from(classes).where(eq(classes.id, id)).limit(1);
    
    if (!existingClass) {
      throw new Error('Turma não encontrada');
    }

    // Se está alterando o professor, verificar se existe
    if (classData.teacherId) {
      const [teacher] = await db.select().from(users)
        .where(and(eq(users.id, classData.teacherId), eq(users.active, true)))
        .limit(1);

      if (!teacher) {
        throw new Error('Professor não encontrado');
      }
    }

    await db.update(classes)
      .set({
        ...classData,
        updatedAt: new Date(),
      })
      .where(eq(classes.id, id));

    return this.getClassById(id);
  }

  static async deleteClass(id: string) {
    const [existingClass] = await db.select().from(classes).where(eq(classes.id, id)).limit(1);
    
    if (!existingClass) {
      throw new Error('Turma não encontrada');
    }

    // Soft delete - marca como inativa
    await db.update(classes)
      .set({
        active: false,
        updatedAt: new Date(),
      })
      .where(eq(classes.id, id));

    return { message: 'Turma removida com sucesso' };
  }

  static async getClassesByTeacher(teacherId: string) {
    const classesData = await db
      .select({
        id: classes.id,
        name: classes.name,
        description: classes.description,
        active: classes.active,
        createdAt: classes.createdAt,
        updatedAt: classes.updatedAt,
      })
      .from(classes)
      .where(and(eq(classes.teacherId, teacherId), eq(classes.active, true)))
      .orderBy(desc(classes.createdAt));

    return classesData;
  }
}
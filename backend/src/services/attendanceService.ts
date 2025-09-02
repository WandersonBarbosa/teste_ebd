import { eq, and, desc, sql, gte, lte } from 'drizzle-orm';
import { db } from '../db/index.js';
import { attendance, attendanceItems, students, classes, users } from '../db/schema.js';
import type { CreateAttendance, AttendanceFilter } from '../types/schemas.js';

export class AttendanceService {
  static async createAttendance(attendanceData: CreateAttendance, createdBy: string) {
    // Verificar se a turma existe
    const [classExists] = await db.select().from(classes)
      .where(and(eq(classes.id, attendanceData.classId), eq(classes.active, true)))
      .limit(1);

    if (!classExists) {
      throw new Error('Turma não encontrada');
    }

    // Verificar se já existe frequência para esta turma nesta data
    const [existingAttendance] = await db.select().from(attendance)
      .where(
        and(
          eq(attendance.classId, attendanceData.classId),
          eq(attendance.attendanceDate, attendanceData.attendanceDate)
        )
      )
      .limit(1);

    if (existingAttendance) {
      throw new Error('Frequência já registrada para esta turma nesta data');
    }

    // Calcular totais
    const totalStudents = attendanceData.students.filter(s => s.present).length;
    const totalBibles = attendanceData.students.filter(s => s.present && s.hasBible).length;
    const totalMagazines = attendanceData.students.filter(s => s.present && s.hasMagazine).length;

    // Criar registro de frequência
    const [newAttendance] = await db.insert(attendance).values({
      classId: attendanceData.classId,
      attendanceDate: attendanceData.attendanceDate,
      createdBy,
      totalStudents,
      totalBibles,
      totalMagazines,
      totalVisitors: attendanceData.totalVisitors,
      offeringAmount: attendanceData.offeringAmount.toString(),
    }).returning();

    // Criar itens de frequência e calcular pontos
    const attendanceItemsData = [];
    const pointsUpdates = [];

    for (const studentAttendance of attendanceData.students) {
      let pointsEarned = 0;

      if (studentAttendance.present) {
        pointsEarned = 5; // Pontos base por presença
        
        if (studentAttendance.hasBible) {
          pointsEarned += 5; // Pontos extras por trazer bíblia
        }
      }

      attendanceItemsData.push({
        attendanceId: newAttendance.id,
        studentId: studentAttendance.studentId,
        present: studentAttendance.present,
        hasBible: studentAttendance.hasBible,
        hasMagazine: studentAttendance.hasMagazine,
        pointsEarned,
      });

      if (pointsEarned > 0) {
        pointsUpdates.push({
          studentId: studentAttendance.studentId,
          points: pointsEarned,
        });
      }
    }

    // Inserir itens de frequência
    await db.insert(attendanceItems).values(attendanceItemsData);

    // Atualizar pontos dos alunos
    for (const pointUpdate of pointsUpdates) {
      await db.update(students)
        .set({
          totalPoints: sql`${students.totalPoints} + ${pointUpdate.points}`,
          updatedAt: new Date(),
        })
        .where(eq(students.id, pointUpdate.studentId));
    }

    return this.getAttendanceById(newAttendance.id);
  }

  static async getAttendances(filter: AttendanceFilter) {
    const { page, limit, classId, startDate, endDate } = filter;
    const offset = (page - 1) * limit;

    let query = db
      .select({
        id: attendance.id,
        classId: attendance.classId,
        className: classes.name,
        teacherName: users.name,
        attendanceDate: attendance.attendanceDate,
        totalStudents: attendance.totalStudents,
        totalBibles: attendance.totalBibles,
        totalMagazines: attendance.totalMagazines,
        totalVisitors: attendance.totalVisitors,
        offeringAmount: attendance.offeringAmount,
        createdAt: attendance.createdAt,
      })
      .from(attendance)
      .leftJoin(classes, eq(attendance.classId, classes.id))
      .leftJoin(users, eq(classes.teacherId, users.id));

    const conditions = [];

    if (classId) {
      conditions.push(eq(attendance.classId, classId));
    }

    if (startDate) {
      conditions.push(gte(attendance.attendanceDate, startDate));
    }

    if (endDate) {
      conditions.push(lte(attendance.attendanceDate, endDate));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const attendancesData = await query
      .orderBy(desc(attendance.attendanceDate))
      .limit(limit)
      .offset(offset);

    return attendancesData;
  }

  static async getAttendanceById(id: string) {
    const [attendanceData] = await db
      .select({
        id: attendance.id,
        classId: attendance.classId,
        className: classes.name,
        teacherId: classes.teacherId,
        teacherName: users.name,
        attendanceDate: attendance.attendanceDate,
        totalStudents: attendance.totalStudents,
        totalBibles: attendance.totalBibles,
        totalMagazines: attendance.totalMagazines,
        totalVisitors: attendance.totalVisitors,
        offeringAmount: attendance.offeringAmount,
        createdAt: attendance.createdAt,
      })
      .from(attendance)
      .leftJoin(classes, eq(attendance.classId, classes.id))
      .leftJoin(users, eq(classes.teacherId, users.id))
      .where(eq(attendance.id, id))
      .limit(1);

    if (!attendanceData) {
      throw new Error('Frequência não encontrada');
    }

    // Buscar itens de frequência
    const items = await db
      .select({
        id: attendanceItems.id,
        studentId: attendanceItems.studentId,
        studentName: students.name,
        present: attendanceItems.present,
        hasBible: attendanceItems.hasBible,
        hasMagazine: attendanceItems.hasMagazine,
        pointsEarned: attendanceItems.pointsEarned,
      })
      .from(attendanceItems)
      .leftJoin(students, eq(attendanceItems.studentId, students.id))
      .where(eq(attendanceItems.attendanceId, id))
      .orderBy(students.name);

    return {
      ...attendanceData,
      items,
    };
  }

  static async getAttendanceByClass(classId: string, limit: number = 10) {
    const attendancesData = await db
      .select({
        id: attendance.id,
        attendanceDate: attendance.attendanceDate,
        totalStudents: attendance.totalStudents,
        totalBibles: attendance.totalBibles,
        totalMagazines: attendance.totalMagazines,
        totalVisitors: attendance.totalVisitors,
        offeringAmount: attendance.offeringAmount,
        createdAt: attendance.createdAt,
      })
      .from(attendance)
      .where(eq(attendance.classId, classId))
      .orderBy(desc(attendance.attendanceDate))
      .limit(limit);

    return attendancesData;
  }

  static async getStudentAttendanceHistory(studentId: string, limit: number = 10) {
    const attendanceHistory = await db
      .select({
        id: attendance.id,
        attendanceDate: attendance.attendanceDate,
        present: attendanceItems.present,
        hasBible: attendanceItems.hasBible,
        hasMagazine: attendanceItems.hasMagazine,
        pointsEarned: attendanceItems.pointsEarned,
        className: classes.name,
      })
      .from(attendanceItems)
      .leftJoin(attendance, eq(attendanceItems.attendanceId, attendance.id))
      .leftJoin(classes, eq(attendance.classId, classes.id))
      .where(eq(attendanceItems.studentId, studentId))
      .orderBy(desc(attendance.attendanceDate))
      .limit(limit);

    return attendanceHistory;
  }

  static async getAttendanceStats(classId?: string, startDate?: string, endDate?: string) {
    let query = db
      .select({
        totalAttendances: sql<number>`count(*)`,
        totalStudents: sql<number>`sum(${attendance.totalStudents})`,
        totalBibles: sql<number>`sum(${attendance.totalBibles})`,
        totalMagazines: sql<number>`sum(${attendance.totalMagazines})`,
        totalVisitors: sql<number>`sum(${attendance.totalVisitors})`,
        totalOffering: sql<number>`sum(${attendance.offeringAmount})`,
      })
      .from(attendance);

    const conditions = [];

    if (classId) {
      conditions.push(eq(attendance.classId, classId));
    }

    if (startDate) {
      conditions.push(gte(attendance.attendanceDate, startDate));
    }

    if (endDate) {
      conditions.push(lte(attendance.attendanceDate, endDate));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const [stats] = await query;

    return {
      totalAttendances: stats.totalAttendances || 0,
      totalStudents: stats.totalStudents || 0,
      totalBibles: stats.totalBibles || 0,
      totalMagazines: stats.totalMagazines || 0,
      totalVisitors: stats.totalVisitors || 0,
      totalOffering: parseFloat(stats.totalOffering?.toString() || '0'),
      biblePercentage: stats.totalStudents ? 
        Math.round((stats.totalBibles / stats.totalStudents) * 100) : 0,
      magazinePercentage: stats.totalStudents ? 
        Math.round((stats.totalMagazines / stats.totalStudents) * 100) : 0,
    };
  }

  static async updateAttendance(id: string, attendanceData: Partial<CreateAttendance>) {
    const [existingAttendance] = await db.select().from(attendance).where(eq(attendance.id, id)).limit(1);
    
    if (!existingAttendance) {
      throw new Error('Frequência não encontrada');
    }

    // Atualizar apenas os campos fornecidos
    const updateData: any = {};
    
    if (attendanceData.totalVisitors !== undefined) {
      updateData.totalVisitors = attendanceData.totalVisitors;
    }
    
    if (attendanceData.offeringAmount !== undefined) {
      updateData.offeringAmount = attendanceData.offeringAmount.toString();
    }

    if (Object.keys(updateData).length > 0) {
      await db.update(attendance)
        .set(updateData)
        .where(eq(attendance.id, id));
    }

    return this.getAttendanceById(id);
  }
}
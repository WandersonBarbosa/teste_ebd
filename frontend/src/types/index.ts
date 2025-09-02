export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'admin' | 'secretary' | 'teacher';
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Class {
  id: string;
  name: string;
  description?: string;
  teacherId: string;
  teacherName: string;
  teacherEmail: string;
  teacherPhone?: string;
  active: boolean;
  studentCount?: number;
  students?: Student[];
  createdAt: string;
  updatedAt: string;
}

export interface Student {
  id: string;
  name: string;
  phone?: string;
  birthDate?: string;
  classId: string;
  className?: string;
  teacherId?: string;
  teacherName?: string;
  teacherEmail?: string;
  totalPoints: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Attendance {
  id: string;
  classId: string;
  className?: string;
  teacherId?: string;
  teacherName?: string;
  attendanceDate: string;
  totalStudents: number;
  totalBibles: number;
  totalMagazines: number;
  totalVisitors: number;
  offeringAmount: string;
  items?: AttendanceItem[];
  createdAt: string;
}

export interface AttendanceItem {
  id: string;
  studentId: string;
  studentName?: string;
  present: boolean;
  hasBible: boolean;
  hasMagazine: boolean;
  pointsEarned: number;
}

export interface AttendanceStats {
  totalAttendances: number;
  totalStudents: number;
  totalBibles: number;
  totalMagazines: number;
  totalVisitors: number;
  totalOffering: number;
  biblePercentage: number;
  magazinePercentage: number;
}

export interface Birthday {
  id: string;
  name: string;
  phone?: string;
  birthDate: string;
  className: string;
  teacherName: string;
  teacherPhone?: string;
}

export interface TopStudent {
  id: string;
  name: string;
  totalPoints: number;
  className: string;
  teacherName: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  errors?: any;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  phone?: string;
  role: 'admin' | 'secretary' | 'teacher';
  password: string;
}

export interface CreateClassData {
  name: string;
  description?: string;
  teacherId: string;
}

export interface CreateStudentData {
  name: string;
  phone?: string;
  birthDate?: string;
  classId: string;
}

export interface CreateAttendanceData {
  classId: string;
  attendanceDate: string;
  totalVisitors: number;
  offeringAmount: number;
  students: {
    studentId: string;
    present: boolean;
    hasBible: boolean;
    hasMagazine: boolean;
  }[];
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface AttendanceFilter extends PaginationParams {
  classId?: string;
  startDate?: string;
  endDate?: string;
}

export interface StudentFilter extends PaginationParams {
  classId?: string;
  active?: boolean;
}
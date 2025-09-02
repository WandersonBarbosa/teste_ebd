// Re-export types from the shared backend types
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
  totalPoints: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceItem {
  studentId: string;
  studentName?: string;
  present: boolean;
  hasBible: boolean;
  hasMagazine: boolean;
  pointsEarned?: number;
}

export interface CreateAttendanceData {
  classId: string;
  attendanceDate: string;
  totalVisitors: number;
  offeringAmount: number;
  students: AttendanceItem[];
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

// Navigation types
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
};

export type MainTabParamList = {
  Classes: undefined;
  Students: undefined;
  Attendance: undefined;
  Profile: undefined;
};

export type ClassStackParamList = {
  ClassList: undefined;
  ClassDetails: { classId: string };
  TakeAttendance: { classId: string };
};

export type StudentStackParamList = {
  StudentList: undefined;
  StudentDetails: { studentId: string };
  AddStudent: undefined;
};
import React, { useEffect, useState } from 'react';
import { 
  AcademicCapIcon, 
  UserGroupIcon, 
  BookOpenIcon,
  NewspaperIcon,
  EyeIcon,
  CurrencyDollarIcon 
} from '@heroicons/react/24/outline';
import { useSocket } from '../components/SocketProvider';
import { apiService } from '../services/apiService';
import type { AttendanceStats, TopStudent, Birthday } from '../types';

interface DashboardStats {
  totalClasses: number;
  totalStudents: number;
  totalTeachers: number;
  attendanceToday: AttendanceStats;
  topStudents: TopStudent[];
  birthdays: Birthday[];
}

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalClasses: 0,
    totalStudents: 0,
    totalTeachers: 0,
    attendanceToday: {
      totalAttendances: 0,
      totalStudents: 0,
      totalBibles: 0,
      totalMagazines: 0,
      totalVisitors: 0,
      totalOffering: 0,
      biblePercentage: 0,
      magazinePercentage: 0,
    },
    topStudents: [],
    birthdays: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const { on, off, emit } = useSocket();

  useEffect(() => {
    loadDashboardStats();
    
    // Setup real-time listeners
    const handleStatsUpdate = (data: any) => {
      console.log('Stats updated:', data);
      loadDashboardStats(); // Reload stats when updated
    };

    const handleAttendanceSubmitted = (data: any) => {
      console.log('Attendance submitted:', data);
      loadDashboardStats(); // Reload stats when new attendance is submitted
    };

    on('dashboard:stats-updated', handleStatsUpdate);
    on('attendance:submitted', handleAttendanceSubmitted);
    on('dashboard:auto-refresh', handleStatsUpdate);

    // Request initial stats
    emit('request:dashboard-stats');

    return () => {
      off('dashboard:stats-updated', handleStatsUpdate);
      off('attendance:submitted', handleAttendanceSubmitted);
      off('dashboard:auto-refresh', handleStatsUpdate);
    };
  }, [on, off, emit]);

  const loadDashboardStats = async () => {
    try {
      setIsLoading(true);
      
      const today = new Date().toISOString().split('T')[0];
      
      const [
        classesResponse,
        studentsResponse,
        teachersResponse,
        attendanceStatsResponse,
        topStudentsResponse,
        birthdaysResponse,
      ] = await Promise.all([
        apiService.get('/classes', { page: 1, limit: 1000 }),
        apiService.get('/students', { page: 1, limit: 1000 }),
        apiService.get('/auth/users', { role: 'teacher' }),
        apiService.get('/attendance/stats/summary', { startDate: today, endDate: today }),
        apiService.get('/students/ranking/points', { limit: 5 }),
        apiService.get('/students/birthdays/month'),
      ]);

      setStats({
        totalClasses: classesResponse.data.data?.length || 0,
        totalStudents: studentsResponse.data.data?.length || 0,
        totalTeachers: teachersResponse.data.data?.length || 0,
        attendanceToday: attendanceStatsResponse.data.data || stats.attendanceToday,
        topStudents: topStudentsResponse.data.data || [],
        birthdays: birthdaysResponse.data.data || [],
      });
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const statsCards = [
    {
      name: 'Total de Turmas',
      value: stats.totalClasses,
      icon: AcademicCapIcon,
      color: 'bg-blue-500',
    },
    {
      name: 'Total de Alunos',
      value: stats.totalStudents,
      icon: UserGroupIcon,
      color: 'bg-green-500',
    },
    {
      name: 'Professores',
      value: stats.totalTeachers,
      icon: UserGroupIcon,
      color: 'bg-purple-500',
    },
    {
      name: 'Presentes Hoje',
      value: stats.attendanceToday.totalStudents,
      icon: UserGroupIcon,
      color: 'bg-yellow-500',
    },
    {
      name: 'Bíblias Hoje',
      value: stats.attendanceToday.totalBibles,
      icon: BookOpenIcon,
      color: 'bg-indigo-500',
    },
    {
      name: 'Revistas Hoje',
      value: stats.attendanceToday.totalMagazines,
      icon: NewspaperIcon,
      color: 'bg-pink-500',
    },
    {
      name: 'Visitantes Hoje',
      value: stats.attendanceToday.totalVisitors,
      icon: EyeIcon,
      color: 'bg-orange-500',
    },
    {
      name: 'Ofertas Hoje',
      value: `R$ ${stats.attendanceToday.totalOffering.toFixed(2)}`,
      icon: CurrencyDollarIcon,
      color: 'bg-emerald-500',
    },
  ];

  if (isLoading) {
    return (
      <div className="animate-pulse">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="h-8 w-8 bg-gray-300 rounded"></div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                    <div className="h-6 bg-gray-300 rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((item) => (
          <div key={item.name} className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`p-2 rounded-md ${item.color}`}>
                    <item.icon className="h-6 w-6 text-white" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {item.name}
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {item.value}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Percentage indicators */}
      {stats.attendanceToday.totalStudents > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Porcentagem de Bíblias
              </h3>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" 
                  style={{ width: `${stats.attendanceToday.biblePercentage}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                {stats.attendanceToday.biblePercentage}% dos alunos trouxeram bíblia
              </p>
            </div>
          </div>
          
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Porcentagem de Revistas
              </h3>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-green-600 h-2.5 rounded-full transition-all duration-300" 
                  style={{ width: `${stats.attendanceToday.magazinePercentage}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                {stats.attendanceToday.magazinePercentage}% dos alunos trouxeram revista
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Top students */}
        <div className="bg-white shadow rounded-lg">
          <div className="p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Top 5 Alunos (Pontos)
            </h3>
            {stats.topStudents.length > 0 ? (
              <div className="space-y-3">
                {stats.topStudents.map((student, index) => (
                  <div key={student.id} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                        index === 0 ? 'bg-yellow-500' : 
                        index === 1 ? 'bg-gray-400' : 
                        index === 2 ? 'bg-orange-500' : 'bg-blue-500'
                      }`}>
                        {index + 1}
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">{student.name}</p>
                        <p className="text-xs text-gray-500">{student.className}</p>
                      </div>
                    </div>
                    <div className="text-sm font-medium text-gray-900">
                      {student.totalPoints} pts
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">Nenhum aluno com pontos ainda</p>
            )}
          </div>
        </div>

        {/* Birthdays this month */}
        <div className="bg-white shadow rounded-lg">
          <div className="p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Aniversariantes do Mês
            </h3>
            {stats.birthdays.length > 0 ? (
              <div className="space-y-3">
                {stats.birthdays.slice(0, 5).map((birthday) => (
                  <div key={birthday.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{birthday.name}</p>
                      <p className="text-xs text-gray-500">{birthday.className}</p>
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(birthday.birthDate + 'T00:00:00').toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit'
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">Nenhum aniversário este mês</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
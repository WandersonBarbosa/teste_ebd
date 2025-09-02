import React from 'react';

export const Attendance: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900">Frequência</h1>
          <p className="mt-2 text-sm text-gray-700">
            Visualize e gerencie a frequência dos alunos
          </p>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <p className="text-gray-500">Funcionalidade em desenvolvimento...</p>
        </div>
      </div>
    </div>
  );
};
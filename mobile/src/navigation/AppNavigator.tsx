import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Import screens
import LoginScreen from '../screens/LoginScreen';
import ClassListScreen from '../screens/ClassListScreen';
import ClassDetailsScreen from '../screens/ClassDetailsScreen';
import TakeAttendanceScreen from '../screens/TakeAttendanceScreen';
import StudentListScreen from '../screens/StudentListScreen';
import StudentDetailsScreen from '../screens/StudentDetailsScreen';
import AddStudentScreen from '../screens/AddStudentScreen';
import ProfileScreen from '../screens/ProfileScreen';

// Import types
import type {
  RootStackParamList,
  AuthStackParamList,
  MainTabParamList,
  ClassStackParamList,
  StudentStackParamList,
} from '../types';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const MainTab = createBottomTabNavigator<MainTabParamList>();
const ClassStack = createNativeStackNavigator<ClassStackParamList>();
const StudentStack = createNativeStackNavigator<StudentStackParamList>();

// Auth Stack Navigator
function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name=\"Login\" component={LoginScreen} />
    </AuthStack.Navigator>
  );
}

// Class Stack Navigator
function ClassNavigator() {
  return (
    <ClassStack.Navigator>
      <ClassStack.Screen 
        name=\"ClassList\" 
        component={ClassListScreen}
        options={{ title: 'Minhas Turmas' }}
      />
      <ClassStack.Screen 
        name=\"ClassDetails\" 
        component={ClassDetailsScreen}
        options={{ title: 'Detalhes da Turma' }}
      />
      <ClassStack.Screen 
        name=\"TakeAttendance\" 
        component={TakeAttendanceScreen}
        options={{ title: 'Registrar Frequência' }}
      />
    </ClassStack.Navigator>
  );
}

// Student Stack Navigator
function StudentNavigator() {
  return (
    <StudentStack.Navigator>
      <StudentStack.Screen 
        name=\"StudentList\" 
        component={StudentListScreen}
        options={{ title: 'Alunos' }}
      />
      <StudentStack.Screen 
        name=\"StudentDetails\" 
        component={StudentDetailsScreen}
        options={{ title: 'Detalhes do Aluno' }}
      />
      <StudentStack.Screen 
        name=\"AddStudent\" 
        component={AddStudentScreen}
        options={{ title: 'Adicionar Aluno' }}
      />
    </StudentStack.Navigator>
  );
}

// Main Tab Navigator
function MainNavigator() {
  return (
    <MainTab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          switch (route.name) {
            case 'Classes':
              iconName = focused ? 'school' : 'school-outline';
              break;
            case 'Students':
              iconName = focused ? 'people' : 'people-outline';
              break;
            case 'Attendance':
              iconName = focused ? 'clipboard' : 'clipboard-outline';
              break;
            case 'Profile':
              iconName = focused ? 'person' : 'person-outline';
              break;
            default:
              iconName = 'home-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#3b82f6',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <MainTab.Screen 
        name=\"Classes\" 
        component={ClassNavigator}
        options={{ title: 'Turmas' }}
      />
      <MainTab.Screen 
        name=\"Students\" 
        component={StudentNavigator}
        options={{ title: 'Alunos' }}
      />
      <MainTab.Screen 
        name=\"Attendance\" 
        component={ClassNavigator}
        options={{ title: 'Frequência' }}
      />
      <MainTab.Screen 
        name=\"Profile\" 
        component={ProfileScreen}
        options={{ title: 'Perfil' }}
      />
    </MainTab.Navigator>
  );
}

// App Navigator
interface AppNavigatorProps {
  isAuthenticated: boolean;
}

export function AppNavigator({ isAuthenticated }: AppNavigatorProps) {
  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <RootStack.Screen name=\"Main\" component={MainNavigator} />
      ) : (
        <RootStack.Screen name=\"Auth\" component={AuthNavigator} />
      )}
    </RootStack.Navigator>
  );
}
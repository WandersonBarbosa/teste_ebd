import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Alert,
  ScrollView,
} from 'react-native';
import {
  Card,
  Title,
  Text,
  Button,
  Checkbox,
  TextInput,
  Chip,
  ActivityIndicator,
  Divider,
} from 'react-native-paper';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { ClassStackParamList, Student, AttendanceItem, CreateAttendanceData } from '../types';
import { apiService } from '../services/apiService';
import { useAuthStore } from '../store/authStore';

type RouteProps = RouteProp<ClassStackParamList, 'TakeAttendance'>;
type NavigationProp = NativeStackNavigationProp<ClassStackParamList, 'TakeAttendance'>;

export default function TakeAttendanceScreen() {
  const route = useRoute<RouteProps>();
  const navigation = useNavigation<NavigationProp>();
  const { classId } = route.params;
  const { user } = useAuthStore();

  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<AttendanceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [visitorsCount, setVisitorsCount] = useState('0');
  const [offeringAmount, setOfferingAmount] = useState('0.00');
  const [className, setClassName] = useState('');

  useEffect(() => {
    loadStudents();
  }, [classId]);

  const loadStudents = async () => {
    try {
      setLoading(true);
      const [classResponse, studentsResponse] = await Promise.all([
        apiService.get(`/classes/${classId}`),
        apiService.get(`/students/class/${classId}`)
      ]);

      const classData = classResponse.data.data;
      const studentsData = studentsResponse.data.data || [];

      setClassName(classData?.name || '');
      setStudents(studentsData);
      
      // Initialize attendance array
      const initialAttendance = studentsData.map((student: Student) => ({
        studentId: student.id,
        studentName: student.name,
        present: false,
        hasBible: false,
        hasMagazine: false,
      }));
      setAttendance(initialAttendance);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar os alunos');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const updateAttendance = (studentId: string, field: keyof AttendanceItem, value: boolean) => {
    setAttendance(prev => 
      prev.map(item => 
        item.studentId === studentId 
          ? { ...item, [field]: value }
          : item
      )
    );
  };

  const handleSubmitAttendance = async () => {
    try {
      setSaving(true);
      
      const attendanceData: CreateAttendanceData = {
        classId,
        attendanceDate: new Date().toISOString().split('T')[0],
        totalVisitors: parseInt(visitorsCount) || 0,
        offeringAmount: parseFloat(offeringAmount) || 0,
        students: attendance,
      };

      await apiService.post('/attendance', attendanceData);
      
      Alert.alert(
        'Sucesso', 
        'Frequência registrada com sucesso!',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erro ao salvar frequência';
      Alert.alert('Erro', message);
    } finally {
      setSaving(false);
    }
  };

  const presentCount = attendance.filter(item => item.present).length;
  const bibleCount = attendance.filter(item => item.present && item.hasBible).length;
  const magazineCount = attendance.filter(item => item.present && item.hasMagazine).length;

  const renderStudentItem = ({ item }: { item: AttendanceItem }) => {
    const student = students.find(s => s.id === item.studentId);
    
    return (
      <Card style={styles.studentCard}>
        <Card.Content>
          <View style={styles.studentHeader}>
            <View style={styles.studentInfo}>
              <Text style={styles.studentName}>{item.studentName}</Text>
              <Text style={styles.studentPoints}>
                {student?.totalPoints || 0} pontos
              </Text>
            </View>
            <Checkbox
              status={item.present ? 'checked' : 'unchecked'}
              onPress={() => updateAttendance(item.studentId, 'present', !item.present)}
            />
          </View>
          
          {item.present && (
            <View style={styles.attendanceOptions}>
              <View style={styles.checkboxRow}>
                <Checkbox
                  status={item.hasBible ? 'checked' : 'unchecked'}
                  onPress={() => updateAttendance(item.studentId, 'hasBible', !item.hasBible)}
                />
                <Text style={styles.checkboxLabel}>Trouxe Bíblia (+5 pts)</Text>
              </View>
              
              <View style={styles.checkboxRow}>
                <Checkbox
                  status={item.hasMagazine ? 'checked' : 'unchecked'}
                  onPress={() => updateAttendance(item.studentId, 'hasMagazine', !item.hasMagazine)}
                />
                <Text style={styles.checkboxLabel}>Trouxe Revista</Text>
              </View>
            </View>
          )}
        </Card.Content>
      </Card>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size=\"large\" />
        <Text style={styles.loadingText}>Carregando alunos...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.summaryCard}>
        <Card.Content>
          <Title>{className}</Title>
          <Text style={styles.date}>{new Date().toLocaleDateString('pt-BR')}</Text>
          
          <View style={styles.statsRow}>
            <Chip mode=\"outlined\" style={styles.statChip}>
              Presentes: {presentCount}
            </Chip>
            <Chip mode=\"outlined\" style={styles.statChip}>
              Bíblias: {bibleCount}
            </Chip>
            <Chip mode=\"outlined\" style={styles.statChip}>
              Revistas: {magazineCount}
            </Chip>
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.additionalCard}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Informações Adicionais</Title>
          
          <TextInput
            label=\"Número de Visitantes\"
            value={visitorsCount}
            onChangeText={setVisitorsCount}
            keyboardType=\"numeric\"
            mode=\"outlined\"
            style={styles.input}
          />
          
          <TextInput
            label=\"Valor da Oferta (R$)\"
            value={offeringAmount}
            onChangeText={setOfferingAmount}
            keyboardType=\"decimal-pad\"
            mode=\"outlined\"
            style={styles.input}
          />
        </Card.Content>
      </Card>

      <View style={styles.studentsSection}>
        <Title style={styles.sectionTitle}>Lista de Alunos</Title>
        
        <FlatList
          data={attendance}
          renderItem={renderStudentItem}
          keyExtractor={(item) => item.studentId}
          scrollEnabled={false}
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button
          mode=\"contained\"
          onPress={handleSubmitAttendance}
          loading={saving}
          disabled={saving || presentCount === 0}
          style={styles.submitButton}
        >
          {saving ? 'Salvando...' : 'Registrar Frequência'}
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: '#6b7280',
  },
  summaryCard: {
    margin: 16,
    elevation: 2,
  },
  date: {
    color: '#6b7280',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statChip: {
    marginRight: 8,
  },
  additionalCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 16,
  },
  input: {
    marginBottom: 12,
  },
  studentsSection: {
    paddingHorizontal: 16,
  },
  studentCard: {
    marginBottom: 8,
    elevation: 1,
  },
  studentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '500',
  },
  studentPoints: {
    fontSize: 12,
    color: '#6b7280',
  },
  attendanceOptions: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  checkboxLabel: {
    marginLeft: 8,
    fontSize: 14,
  },
  buttonContainer: {
    padding: 16,
  },
  submitButton: {
    paddingVertical: 8,
  },
});
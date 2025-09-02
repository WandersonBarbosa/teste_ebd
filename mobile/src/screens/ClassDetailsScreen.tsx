import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Text,
  Button,
  Chip,
  ActivityIndicator,
  List,
  Divider,
} from 'react-native-paper';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { ClassStackParamList, Class, Student } from '../types';
import { apiService } from '../services/apiService';

type RouteProps = RouteProp<ClassStackParamList, 'ClassDetails'>;
type NavigationProp = NativeStackNavigationProp<ClassStackParamList, 'ClassDetails'>;

export default function ClassDetailsScreen() {
  const route = useRoute<RouteProps>();
  const navigation = useNavigation<NavigationProp>();
  const { classId } = route.params;

  const [classData, setClassData] = useState<Class | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadClassData();
  }, [classId]);

  const loadClassData = async () => {
    try {
      setLoading(true);
      const response = await apiService.get(`/classes/${classId}`);
      const data = response.data.data;
      
      setClassData(data);
      setStudents(data.students || []);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar os detalhes da turma');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleTakeAttendance = () => {
    navigation.navigate('TakeAttendance', { classId });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size=\"large\" />
        <Text style={styles.loadingText}>Carregando detalhes...</Text>
      </View>
    );
  }

  if (!classData) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Turma não encontrada</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.title}>{classData.name}</Title>
          {classData.description && (
            <Text style={styles.description}>{classData.description}</Text>
          )}
          
          <View style={styles.statsRow}>
            <Chip mode=\"outlined\" style={styles.chip}>
              {students.length} alunos
            </Chip>
            <Chip mode=\"outlined\" style={styles.chip}>
              Ativa
            </Chip>
          </View>

          <Button
            mode=\"contained\"
            onPress={handleTakeAttendance}
            style={styles.attendanceButton}
            icon=\"clipboard-check\"
          >
            Registrar Frequência
          </Button>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Professor</Title>
          <List.Item
            title={classData.teacherName}
            description={classData.teacherEmail}
            left={props => <List.Icon {...props} icon=\"account\" />}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Alunos da Turma</Title>
          
          {students.length === 0 ? (
            <Text style={styles.emptyText}>Nenhum aluno cadastrado nesta turma</Text>
          ) : (
            students.map((student, index) => (
              <View key={student.id}>
                <List.Item
                  title={student.name}
                  description={`${student.totalPoints} pontos`}
                  left={props => <List.Icon {...props} icon=\"account-school\" />}
                  right={() => (
                    <View style={styles.pointsContainer}>
                      <Chip mode=\"outlined\" compact>
                        {student.totalPoints} pts
                      </Chip>
                    </View>
                  )}
                />
                {index < students.length - 1 && <Divider />}
              </View>
            ))
          )}
        </Card.Content>
      </Card>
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#6b7280',
  },
  card: {
    margin: 16,
    elevation: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  description: {
    color: '#6b7280',
    marginBottom: 16,
    lineHeight: 20,
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  chip: {
    marginRight: 8,
  },
  attendanceButton: {
    paddingVertical: 4,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 8,
  },
  emptyText: {
    color: '#6b7280',
    textAlign: 'center',
    padding: 16,
  },
  pointsContainer: {
    justifyContent: 'center',
  },
});
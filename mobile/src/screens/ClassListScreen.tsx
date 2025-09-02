import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  Text,
  ActivityIndicator,
  FAB,
  Chip,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { ClassStackParamList, Class } from '../types';
import { apiService } from '../services/apiService';
import { useAuthStore } from '../store/authStore';

type NavigationProp = NativeStackNavigationProp<ClassStackParamList, 'ClassList'>;

export default function ClassListScreen() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuthStore();

  useEffect(() => {
    loadClasses();
  }, []);

  const loadClasses = async () => {
    try {
      setLoading(true);
      // Load classes for the current teacher
      const response = await apiService.get<Class[]>('/classes/my/classes');
      setClasses(response.data.data || []);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar as turmas');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadClasses();
    setRefreshing(false);
  };

  const handleClassPress = (classItem: Class) => {
    navigation.navigate('ClassDetails', { classId: classItem.id });
  };

  const handleTakeAttendance = (classItem: Class) => {
    navigation.navigate('TakeAttendance', { classId: classItem.id });
  };

  const renderClassItem = ({ item }: { item: Class }) => (
    <Card style={styles.card} onPress={() => handleClassPress(item)}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <Title style={styles.className}>{item.name}</Title>
          <Chip mode=\"outlined\" compact>
            {item.studentCount || 0} alunos
          </Chip>
        </View>
        
        {item.description && (
          <Paragraph style={styles.description}>{item.description}</Paragraph>
        )}
        
        <View style={styles.cardActions}>
          <Button 
            mode=\"outlined\"
            onPress={() => handleClassPress(item)}
            style={styles.actionButton}
          >
            Detalhes
          </Button>
          <Button 
            mode=\"contained\"
            onPress={() => handleTakeAttendance(item)}
            style={styles.actionButton}
          >
            Frequência
          </Button>
        </View>
      </Card.Content>
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size=\"large\" />
        <Text style={styles.loadingText}>Carregando turmas...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Title style={styles.headerTitle}>Olá, {user?.name}!</Title>
        <Text style={styles.headerSubtitle}>Suas turmas da EBD</Text>
      </View>

      {classes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Nenhuma turma encontrada</Text>
          <Text style={styles.emptySubtext}>
            Entre em contato com a secretaria para ter turmas atribuídas
          </Text>
        </View>
      ) : (
        <FlatList
          data={classes}
          renderItem={renderClassItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
            />
          }
        />
      )}
    </View>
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
  header: {
    backgroundColor: 'white',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 4,
  },
  listContainer: {
    padding: 16,
  },
  card: {
    marginBottom: 12,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  className: {
    flex: 1,
    marginRight: 8,
  },
  description: {
    color: '#6b7280',
    marginBottom: 16,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 0.48,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#374151',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
  },
});
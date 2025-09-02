import React from 'react';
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
  List,
  Divider,
} from 'react-native-paper';
import { useAuthStore } from '../store/authStore';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    Alert.alert(
      'Sair',
      'Tem certeza que deseja sair do aplicativo?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Sair', 
          style: 'destructive',
          onPress: () => logout()
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.profileHeader}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user?.name?.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.profileInfo}>
              <Title style={styles.name}>{user?.name}</Title>
              <Text style={styles.email}>{user?.email}</Text>
              <Text style={styles.role}>Professor</Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Informações</Title>
          
          <List.Item
            title=\"Email\"
            description={user?.email}
            left={props => <List.Icon {...props} icon=\"email\" />}
          />
          <Divider />
          
          {user?.phone && (
            <>
              <List.Item
                title=\"Telefone\"
                description={user.phone}
                left={props => <List.Icon {...props} icon=\"phone\" />}
              />
              <Divider />
            </>
          )}
          
          <List.Item
            title=\"Função\"
            description=\"Professor\"
            left={props => <List.Icon {...props} icon=\"school\" />}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Configurações</Title>
          
          <List.Item
            title=\"Sobre o Aplicativo\"
            description=\"Versão 1.0.0\"
            left={props => <List.Icon {...props} icon=\"information\" />}
            onPress={() => Alert.alert('Sobre', 'EBD Mobile v1.0.0\nSistema de Gerenciamento da Escola Bíblica Dominical')}
          />
          <Divider />
          
          <List.Item
            title=\"Sair\"
            description=\"Fazer logout do aplicativo\"
            left={props => <List.Icon {...props} icon=\"logout\" />}
            onPress={handleLogout}
          />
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
  card: {
    margin: 16,
    elevation: 2,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
  },
  profileInfo: {
    flex: 1,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  email: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 4,
  },
  role: {
    fontSize: 14,
    color: '#3b82f6',
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 8,
  },
});
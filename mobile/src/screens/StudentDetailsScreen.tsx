import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Card, Title } from 'react-native-paper';

export default function StudentDetailsScreen() {
  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title>Detalhes do Aluno</Title>
          <Text style={styles.text}>Funcionalidade em desenvolvimento...</Text>
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
    padding: 16,
  },
  card: {
    elevation: 2,
  },
  text: {
    color: '#6b7280',
    marginTop: 8,
  },
});
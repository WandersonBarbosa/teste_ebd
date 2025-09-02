import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import {
  TextInput,
  Button,
  Title,
  Text,
  Card,
  IconButton,
} from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '../store/authStore';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login, isLoading, error, clearError } = useAuthStore();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos');
      return;
    }

    try {
      clearError();
      await login({ email, password });
    } catch (error) {
      Alert.alert('Erro de Login', 'Email ou senha inválidos');
    }
  };

  return (
    <>
      <StatusBar style=\"light\" backgroundColor=\"#3b82f6\" />
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollView}>
          <View style={styles.header}>
            <IconButton
              icon=\"school\"
              size={80}
              iconColor=\"white\"
            />
            <Title style={styles.title}>EBD Mobile</Title>
            <Text style={styles.subtitle}>Sistema de Gerenciamento da Escola Bíblica Dominical</Text>
          </View>

          <Card style={styles.card}>
            <Card.Content>
              <Title style={styles.cardTitle}>Acesso para Professores</Title>
              
              <TextInput
                label=\"Email\"
                value={email}
                onChangeText={setEmail}
                keyboardType=\"email-address\"
                autoCapitalize=\"none\"
                autoComplete=\"email\"
                style={styles.input}
                mode=\"outlined\"
              />
              
              <TextInput
                label=\"Senha\"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize=\"none\"
                style={styles.input}
                mode=\"outlined\"
                right={
                  <TextInput.Icon
                    icon={showPassword ? 'eye-off' : 'eye'}
                    onPress={() => setShowPassword(!showPassword)}
                  />
                }
              />

              {error && (
                <Text style={styles.error}>{error}</Text>
              )}

              <Button
                mode=\"contained\"
                onPress={handleLogin}
                loading={isLoading}
                disabled={isLoading}
                style={styles.button}
              >
                {isLoading ? 'Entrando...' : 'Entrar'}
              </Button>

              <Text style={styles.helpText}>
                Acesso restrito para professores autorizados
              </Text>
            </Card.Content>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#3b82f6',
  },
  scrollView: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginTop: 8,
  },
  card: {
    elevation: 8,
    borderRadius: 12,
  },
  cardTitle: {
    textAlign: 'center',
    marginBottom: 24,
    color: '#1f2937',
  },
  input: {
    marginBottom: 16,
  },
  button: {
    marginTop: 16,
    paddingVertical: 8,
  },
  error: {
    color: '#dc2626',
    textAlign: 'center',
    marginBottom: 16,
  },
  helpText: {
    textAlign: 'center',
    marginTop: 16,
    color: '#6b7280',
    fontSize: 12,
  },
});
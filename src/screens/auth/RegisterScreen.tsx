import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { TextInput, Button, Text, Snackbar, useTheme } from 'react-native-paper';
import { useAppDispatch, useAppSelector } from '../../store';
import { register, clearError } from '../../store/slices/authSlice';

const RegisterScreen = ({ navigation }: any) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector(state => state.auth);

  const [form, setForm] = useState({
    displayName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [validationError, setValidationError] = useState('');

  const update = (key: keyof typeof form) => (val: string) =>
    setForm(prev => ({ ...prev, [key]: val }));

  const handleRegister = () => {
    const { displayName, username, email, password, confirmPassword } = form;

    if (!displayName.trim() || !username.trim() || !email.trim() || !password) {
      return setValidationError('Bütün sahələri doldurun');
    }
    if (username.length < 3) {
      return setValidationError('İstifadəçi adı minimum 3 simvol olmalıdır');
    }
    if (!/^[a-z0-9_]+$/.test(username.toLowerCase())) {
      return setValidationError('İstifadəçi adı yalnız hərf, rəqəm və _ ola bilər');
    }
    if (password.length < 6) {
      return setValidationError('Şifrə minimum 6 simvol olmalıdır');
    }
    if (password !== confirmPassword) {
      return setValidationError('Şifrələr uyğun gəlmir');
    }

    dispatch(register({
      email: email.trim(),
      password,
      username: username.trim(),
      displayName: displayName.trim(),
    }));
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text variant="displaySmall" style={[styles.title, { color: theme.colors.primary }]}>
          Qeydiyyat
        </Text>

        <TextInput
          label="Ad Soyad"
          value={form.displayName}
          onChangeText={update('displayName')}
          mode="outlined"
          style={styles.input}
          left={<TextInput.Icon icon="account" />}
        />

        <TextInput
          label="İstifadəçi adı"
          value={form.username}
          onChangeText={update('username')}
          mode="outlined"
          autoCapitalize="none"
          style={styles.input}
          left={<TextInput.Icon icon="at" />}
        />

        <TextInput
          label="Email"
          value={form.email}
          onChangeText={update('email')}
          mode="outlined"
          autoCapitalize="none"
          keyboardType="email-address"
          style={styles.input}
          left={<TextInput.Icon icon="email" />}
        />

        <TextInput
          label="Şifrə"
          value={form.password}
          onChangeText={update('password')}
          mode="outlined"
          secureTextEntry
          style={styles.input}
          left={<TextInput.Icon icon="lock" />}
        />

        <TextInput
          label="Şifrəni təsdiqlə"
          value={form.confirmPassword}
          onChangeText={update('confirmPassword')}
          mode="outlined"
          secureTextEntry
          style={styles.input}
          left={<TextInput.Icon icon="lock-check" />}
        />

        <Button
          mode="contained"
          onPress={handleRegister}
          loading={loading}
          disabled={loading}
          style={styles.button}
          contentStyle={styles.buttonContent}
        >
          Qeydiyyatdan keç
        </Button>

        <View style={styles.footer}>
          <Text>Hesabınız var? </Text>
          <Button mode="text" onPress={() => navigation.goBack()} compact>
            Daxil ol
          </Button>
        </View>
      </ScrollView>

      <Snackbar
        visible={!!error || !!validationError}
        onDismiss={() => {
          dispatch(clearError());
          setValidationError('');
        }}
        duration={3000}
      >
        {error || validationError}
      </Snackbar>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flexGrow: 1, padding: 24, paddingTop: 60 },
  title: { textAlign: 'center', fontWeight: 'bold', marginBottom: 24 },
  input: { marginBottom: 12 },
  button: { marginTop: 16, borderRadius: 8 },
  buttonContent: { paddingVertical: 6 },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 24 },
});

export default RegisterScreen;

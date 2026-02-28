import React, { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../store/authStore';
import { BorderRadius, Colors, Spacing, Typography } from '../theme';

const LoginScreen = () => {
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const serverError = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);

  const emailError = useMemo(() => {
    if (!emailTouched) return null;
    if (!email.trim()) return "L'email est obligatoire.";
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!isValid) return 'Email invalide.';
    return null;
  }, [email, emailTouched]);

  const passwordError = useMemo(() => {
    if (!passwordTouched) return null;
    if (!password.trim()) return 'Le mot de passe est obligatoire.';
    if (password.trim().length < 4) return 'Le mot de passe est trop court.';
    return null;
  }, [password, passwordTouched]);

  const formInvalid = Boolean(emailError || passwordError || !email.trim() || !password.trim());

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Connexion Admin</Text>
        <Text style={styles.subtitle}>Acces reserve au tableau de bord.</Text>
        <View style={styles.hintCard}>
          <Text style={styles.hintLabel}>Mode mock</Text>
          <Text style={styles.hintText}>Email: oga@gmail.com</Text>
          <Text style={styles.hintText}>Password: oga123</Text>
        </View>

        <TextInput
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            if (serverError) clearError();
          }}
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={Colors.textTertiary}
          autoCapitalize="none"
          keyboardType="email-address"
          onBlur={() => setEmailTouched(true)}
        />
        {emailError ? <Text style={styles.fieldError}>{emailError}</Text> : null}
        <TextInput
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            if (serverError) clearError();
          }}
          style={styles.input}
          placeholder="Mot de passe"
          placeholderTextColor={Colors.textTertiary}
          secureTextEntry
          onBlur={() => setPasswordTouched(true)}
        />
        {passwordError ? <Text style={styles.fieldError}>{passwordError}</Text> : null}
        {serverError ? <Text style={styles.serverError}>{serverError}</Text> : null}

        <TouchableOpacity
          style={[styles.button, (isLoading || formInvalid) && styles.buttonDisabled]}
          disabled={isLoading || formInvalid}
          activeOpacity={0.8}
          onPress={() => login(email.trim(), password)}
        >
          {isLoading ? (
            <ActivityIndicator color={Colors.textInverse} />
          ) : (
            <Text style={styles.buttonText}>Se connecter</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: Spacing.lg,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  title: {
    ...Typography.h2,
    color: Colors.textPrimary,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  hintCard: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySurface,
    padding: Spacing.md,
    gap: 2,
  },
  hintLabel: {
    ...Typography.captionMedium,
    color: Colors.primary,
  },
  hintText: {
    ...Typography.caption,
    color: Colors.textPrimary,
  },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    color: Colors.textPrimary,
    backgroundColor: Colors.surfaceElevated,
    ...Typography.body,
  },
  fieldError: {
    ...Typography.caption,
    color: Colors.danger,
    marginTop: -6,
  },
  serverError: {
    ...Typography.caption,
    color: Colors.danger,
    marginTop: 2,
  },
  button: {
    marginTop: Spacing.sm,
    height: 46,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    ...Typography.bodyMedium,
    color: Colors.textInverse,
  },
});

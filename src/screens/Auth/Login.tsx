import { useState } from 'react';
import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../../auth/AuthContext';
import TextField from '../../components/form/TextField';
import { useSubmit } from '../../components/form/useSubmit';
import type { AuthStackParamList } from '../../navigation/types';
import { useThemedStyles } from '../../theme/ThemeContext';
import type { Colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { getEmailError } from '../../utils/validation';
import AuthForm from './components/AuthForm';

const Login = ({ navigation }: NativeStackScreenProps<AuthStackParamList, 'Login'>) => {
  const styles = useThemedStyles(createStyles);
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // The errors only appear after the first attempt.
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const { isSubmitting, error, handleSubmit } = useSubmit(() => signIn({ email, password }));

  const emailError = getEmailError(email);
  const passwordError = password ? undefined : 'Digite sua senha.';

  const submit = () => {
    setWasSubmitted(true);
    if (!emailError && !passwordError) {
      handleSubmit();
    }
  };

  return (
    <AuthForm
      title="Entrar"
      subtitle="Acesse sua conta para responder aos quizzes."
      error={error}
      isSubmitting={isSubmitting}
      submitLabel="Entrar"
      onSubmit={submit}
      switchQuestion="Ainda não tem conta?"
      switchLabel="Criar conta"
      onSwitch={() => navigation.navigate('Register')}
    >
      <TextField
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        error={wasSubmitted ? emailError : undefined}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        maxLength={254}
      />
      <TextField
        label="Senha"
        value={password}
        onChangeText={setPassword}
        error={wasSubmitted ? passwordError : undefined}
        isPassword
        autoCapitalize="none"
        autoComplete="current-password"
        maxLength={128}
        onSubmitEditing={submit}
      />
      <TouchableOpacity
        style={styles.forgot}
        onPress={() => navigation.navigate('ForgotPassword', { email })}
        disabled={isSubmitting}
        accessibilityRole="button"
        hitSlop={8}
      >
        <Text style={styles.forgotText}>Esqueci minha senha</Text>
      </TouchableOpacity>
    </AuthForm>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  forgot: {
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  forgotText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
});

export default Login;

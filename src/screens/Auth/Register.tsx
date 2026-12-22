import { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../../auth/AuthContext';
import TextField from '../../components/form/TextField';
import { useSubmit } from '../../components/form/useSubmit';
import type { AuthStackParamList } from '../../navigation/types';
import { getEmailError, getNewPasswordError } from '../../utils/validation';
import AuthForm from './components/AuthForm';

const Register = ({ navigation }: NativeStackScreenProps<AuthStackParamList, 'Register'>) => {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // The errors only appear after the first attempt.
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const { isSubmitting, error, handleSubmit } = useSubmit(() => signUp({ name, email, password }));

  const nameError = name.trim() ? undefined : 'Digite seu nome.';
  const emailError = getEmailError(email);
  const passwordError = getNewPasswordError(password);

  const submit = () => {
    setWasSubmitted(true);
    if (!nameError && !emailError && !passwordError) {
      handleSubmit();
    }
  };

  return (
    <AuthForm
      title="Criar conta"
      subtitle="É rápido, e você já sai jogando."
      error={error}
      isSubmitting={isSubmitting}
      submitLabel="Criar conta"
      onSubmit={submit}
      switchQuestion="Já tem conta?"
      switchLabel="Entrar"
      onSwitch={() => navigation.goBack()}
    >
      <TextField
        label="Nome"
        value={name}
        onChangeText={setName}
        error={wasSubmitted ? nameError : undefined}
        autoCapitalize="words"
        autoComplete="name"
        maxLength={60}
      />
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
        label="Senha (mínimo de 8 caracteres)"
        value={password}
        onChangeText={setPassword}
        error={wasSubmitted ? passwordError : undefined}
        isPassword
        autoCapitalize="none"
        autoComplete="new-password"
        maxLength={128}
        onSubmitEditing={submit}
      />
    </AuthForm>
  );
};

export default Register;

import { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { forgotPassword } from '../../api/auth';
import TextField from '../../components/form/TextField';
import { useSubmit } from '../../components/form/useSubmit';
import type { AuthStackParamList } from '../../navigation/types';
import { getEmailError } from '../../utils/validation';
import AuthForm from './components/AuthForm';

const ForgotPassword = ({ route, navigation }: NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>) => {
  const [email, setEmail] = useState(route.params.email);
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const { isSubmitting, error, handleSubmit } = useSubmit(async () => {
    await forgotPassword(email);
    navigation.navigate('ResetPassword', { email: email.trim() });
  });

  const emailError = getEmailError(email);

  const submit = () => {
    setWasSubmitted(true);
    if (!emailError) {
      handleSubmit();
    }
  };

  return (
    <AuthForm
      title="Esqueceu a senha?"
      subtitle="Digite o e-mail da sua conta. Vamos enviar um código para você criar uma nova senha."
      error={error}
      isSubmitting={isSubmitting}
      submitLabel="Enviar código"
      onSubmit={submit}
      switchQuestion="Lembrou a senha?"
      switchLabel="Entrar"
      onSwitch={() => navigation.popTo('Login')}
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
        onSubmitEditing={submit}
      />
    </AuthForm>
  );
};

export default ForgotPassword;

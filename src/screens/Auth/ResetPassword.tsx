import { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../../auth/AuthContext';
import TextField from '../../components/form/TextField';
import { useSubmit } from '../../components/form/useSubmit';
import type { AuthStackParamList } from '../../navigation/types';
import { getCodeError, getNewPasswordError } from '../../utils/validation';
import AuthForm from './components/AuthForm';

const ResetPassword = ({ route, navigation }: NativeStackScreenProps<AuthStackParamList, 'ResetPassword'>) => {
  const { email } = route.params;
  const { resetPassword } = useAuth();
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const { isSubmitting, error, handleSubmit } = useSubmit(() =>
    resetPassword({ email, code: code.trim(), newPassword })
  );

  const codeError = getCodeError(code);
  const passwordError = getNewPasswordError(newPassword);

  const submit = () => {
    setWasSubmitted(true);
    if (!codeError && !passwordError) {
      handleSubmit();
    }
  };

  return (
    <AuthForm
      title="Criar nova senha"
      subtitle={`Se existir uma conta com ${email}, o código chega em instantes. Ele vale por 15 minutos.`}
      error={error}
      isSubmitting={isSubmitting}
      submitLabel="Salvar e entrar"
      onSubmit={submit}
      switchQuestion="Não chegou em um minuto?"
      switchLabel="Pedir outro código"
      onSwitch={() => navigation.goBack()}
    >
      <TextField
        label="Código"
        value={code}
        onChangeText={setCode}
        error={wasSubmitted ? codeError : undefined}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        maxLength={8}
      />
      <TextField
        label="Nova senha (mínimo de 8 caracteres)"
        value={newPassword}
        onChangeText={setNewPassword}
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

export default ResetPassword;

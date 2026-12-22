import { useState } from 'react';
import { useAuth } from '../../auth/AuthContext';
import TextField from '../../components/form/TextField';
import { useSubmit } from '../../components/form/useSubmit';
import { getNewPasswordError } from '../../utils/validation';
import AccountForm from './components/AccountForm';

const ChangePassword = () => {
  const { changePassword } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const [isSaved, setSaved] = useState(false);
  const { isSubmitting, error, handleSubmit } = useSubmit(async () => {
    await changePassword({ currentPassword, newPassword });
    setSaved(true);
  });

  const currentError = currentPassword ? undefined : 'Digite sua senha atual.';
  const newError = getNewPasswordError(newPassword);
  const confirmationError = confirmation === newPassword ? undefined : 'As senhas não são iguais.';

  const submit = () => {
    setWasSubmitted(true);
    if (!currentError && !newError && !confirmationError) {
      handleSubmit();
    }
  };

  return (
    <AccountForm
      title="Mudar senha"
      error={error}
      isSubmitting={isSubmitting}
      submitLabel="Salvar senha"
      onSubmit={submit}
      successMessage={isSaved ? 'Pronto! Sua senha mudou, e os outros aparelhos saíram da conta.' : undefined}
    >
      <TextField
        label="Senha atual"
        value={currentPassword}
        onChangeText={setCurrentPassword}
        error={wasSubmitted ? currentError : undefined}
        isPassword
        autoCapitalize="none"
        autoComplete="current-password"
        maxLength={128}
      />
      <TextField
        label="Nova senha (mínimo de 8 caracteres)"
        value={newPassword}
        onChangeText={setNewPassword}
        error={wasSubmitted ? newError : undefined}
        isPassword
        autoCapitalize="none"
        autoComplete="new-password"
        maxLength={128}
      />
      <TextField
        label="Repita a nova senha"
        value={confirmation}
        onChangeText={setConfirmation}
        error={wasSubmitted ? confirmationError : undefined}
        isPassword
        autoCapitalize="none"
        autoComplete="new-password"
        maxLength={128}
        onSubmitEditing={submit}
      />
    </AccountForm>
  );
};

export default ChangePassword;

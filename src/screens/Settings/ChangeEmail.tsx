import { useState } from 'react';
import { useAuth, useUser } from '../../auth/AuthContext';
import TextField from '../../components/form/TextField';
import { useSubmit } from '../../components/form/useSubmit';
import { getEmailError } from '../../utils/validation';
import AccountForm from './components/AccountForm';

const ChangeEmail = () => {
  const { changeEmail } = useAuth();
  const { email: currentEmail } = useUser();
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const [isSaved, setSaved] = useState(false);
  const { isSubmitting, error, handleSubmit } = useSubmit(async () => {
    await changeEmail({ email, currentPassword });
    setSaved(true);
  });

  const isSameEmail = email.trim().toLowerCase() === currentEmail;
  const emailError = isSameEmail ? 'Este já é o seu e-mail.' : getEmailError(email);
  const passwordError = currentPassword ? undefined : 'Digite sua senha.';

  const submit = () => {
    setWasSubmitted(true);
    if (!emailError && !passwordError) {
      handleSubmit();
    }
  };

  return (
    <AccountForm
      title="Mudar e-mail"
      error={error}
      isSubmitting={isSubmitting}
      submitLabel="Salvar e-mail"
      onSubmit={submit}
      successMessage={isSaved ? `Pronto! Agora você entra com ${currentEmail}.` : undefined}
    >
      <TextField
        label="Novo e-mail"
        value={email}
        onChangeText={setEmail}
        error={wasSubmitted ? emailError : undefined}
        placeholder={currentEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        maxLength={254}
      />
      <TextField
        label="Senha atual"
        value={currentPassword}
        onChangeText={setCurrentPassword}
        error={wasSubmitted ? passwordError : undefined}
        isPassword
        autoCapitalize="none"
        autoComplete="current-password"
        maxLength={128}
        onSubmitEditing={submit}
      />
    </AccountForm>
  );
};

export default ChangeEmail;

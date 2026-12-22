import { KeyboardAvoidingView, ScrollView, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BackHeader from '../../../components/BackHeader';
import Screen from '../../../components/Screen';
import SubmitButton from '../../../components/form/SubmitButton';
import { useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

interface AccountFormProps {
  title: string;
  children: React.ReactNode;
  error?: string;
  isSubmitting: boolean;
  submitLabel: string;
  onSubmit: () => void;
  /** Replaces the form after the change is saved. */
  successMessage?: string;
}

const AccountForm: React.FC<AccountFormProps> = ({
  title,
  children,
  error,
  isSubmitting,
  submitLabel,
  onSubmit,
  successMessage,
}) => {
  const styles = useThemedStyles(createStyles);
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const goBack = () => navigation.goBack();

  return (
    <Screen>
      <BackHeader title={title} />

      <KeyboardAvoidingView style={styles.container} behavior="padding">
        <ScrollView
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {successMessage ? (
            <>
              <Text style={styles.success} accessibilityRole="alert">{successMessage}</Text>
              <SubmitButton label="Voltar às configurações" onPress={goBack} />
            </>
          ) : (
            <>
              {children}
              <SubmitButton label={submitLabel} error={error} isSubmitting={isSubmitting} onPress={onSubmit} />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  container: {
    flex: 1,
  },
  success: {
    marginBottom: 24,
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.regular,
  },
});

export default AccountForm;

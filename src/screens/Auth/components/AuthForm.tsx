import { KeyboardAvoidingView, ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Screen from '../../../components/Screen';
import SubmitButton from '../../../components/form/SubmitButton';
import { useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

interface AuthFormProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  error?: string;
  isSubmitting: boolean;
  submitLabel: string;
  onSubmit: () => void;
  switchQuestion: string;
  switchLabel: string;
  onSwitch: () => void;
}

const AuthForm: React.FC<AuthFormProps> = ({
  title,
  subtitle,
  children,
  error,
  isSubmitting,
  submitLabel,
  onSubmit,
  switchQuestion,
  switchLabel,
  onSwitch,
}) => {
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();

  return (
    <Screen>
      <KeyboardAvoidingView style={styles.container} behavior="padding">
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.brand}>Quiz App</Text>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>

          {children}

          <SubmitButton label={submitLabel} error={error} isSubmitting={isSubmitting} onPress={onSubmit} />

          <View style={styles.switch}>
            <Text style={styles.switchQuestion}>{switchQuestion}</Text>
            <TouchableOpacity onPress={onSwitch} disabled={isSubmitting} accessibilityRole="button" hitSlop={12}>
              <Text style={styles.switchLabel}>{switchLabel}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  brand: {
    marginBottom: 32,
    color: colors.primary,
    fontSize: 18,
    fontFamily: fonts.bold,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontFamily: fonts.bold,
  },
  subtitle: {
    marginTop: 4,
    marginBottom: 24,
    color: colors.textSecondary,
    fontSize: 14,
    fontFamily: fonts.regular,
  },
  switch: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    marginTop: 24,
  },
  switchQuestion: {
    color: colors.textSecondary,
    fontSize: 14,
    fontFamily: fonts.regular,
  },
  switchLabel: {
    color: colors.text,
    fontSize: 14,
    fontFamily: fonts.bold,
    textDecorationLine: 'underline',
  },
});

export default AuthForm;

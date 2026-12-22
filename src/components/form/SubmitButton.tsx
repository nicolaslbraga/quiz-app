import { ActivityIndicator, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme, useThemedStyles } from '../../theme/ThemeContext';
import type { Colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

interface SubmitButtonProps {
  label: string;
  /** Shown above the button when the submit fails. */
  error?: string;
  isSubmitting?: boolean;
  onPress: () => void;
}

const SubmitButton: React.FC<SubmitButtonProps> = ({ label, error, isSubmitting = false, onPress }) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <>
      {error !== undefined && (
        <Text style={styles.error} accessibilityRole="alert">{error}</Text>
      )}
      <TouchableOpacity
        style={styles.button}
        onPress={onPress}
        disabled={isSubmitting}
        accessibilityRole="button"
        accessibilityState={{ busy: isSubmitting }}
      >
        {isSubmitting ? (
          <ActivityIndicator color={colors.onPrimary} accessibilityLabel="Carregando" />
        ) : (
          <Text style={styles.buttonText}>{label}</Text>
        )}
      </TouchableOpacity>
    </>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  error: {
    marginBottom: 16,
    color: colors.wrong,
    fontSize: 14,
    fontFamily: fonts.regular,
  },
  button: {
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: colors.primary,
  },
  buttonText: {
    color: colors.onPrimary,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
});

export default SubmitButton;

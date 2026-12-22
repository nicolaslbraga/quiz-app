import { ActivityIndicator, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import type { Colors } from '../theme/colors';
import { fonts } from '../theme/fonts';

interface LoadStatusProps {
  /** Without it, shows the loading indicator. */
  errorTitle?: string;
  onRetry: () => void;
}

/** Fills the screen while something loads, or when it fails. */
const LoadStatus: React.FC<LoadStatusProps> = ({ errorTitle, onRetry }) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      {errorTitle ? (
        <>
          <Text style={styles.title}>{errorTitle}</Text>
          <Text style={styles.message}>Confira sua conexão e tente de novo.</Text>
          <TouchableOpacity style={styles.button} onPress={onRetry} accessibilityRole="button">
            <Text style={styles.buttonText}>Tentar de novo</Text>
          </TouchableOpacity>
        </>
      ) : (
        <ActivityIndicator size="large" color={colors.primary} accessibilityLabel="Carregando" />
      )}
    </View>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: colors.background,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    textAlign: 'center',
    fontFamily: fonts.bold,
  },
  message: {
    marginTop: 8,
    marginBottom: 24,
    color: colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    fontFamily: fonts.regular,
  },
  button: {
    paddingVertical: 15,
    paddingHorizontal: 32,
    borderRadius: 10,
    backgroundColor: colors.primary,
  },
  buttonText: {
    color: colors.onPrimary,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
});

export default LoadStatus;

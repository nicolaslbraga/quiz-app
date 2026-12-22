import { ActivityIndicator, View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import type { Colors } from '../theme/colors';
import { fonts } from '../theme/fonts';

interface ConfirmModalProps {
  isVisible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  /** Replaces the buttons with a loading indicator. */
  isLoading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isVisible,
  title,
  message,
  confirmLabel,
  cancelLabel,
  isLoading = false,
  onCancel,
  onConfirm,
}) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <Modal animationType="fade" transparent visible={isVisible} onRequestClose={isLoading ? undefined : onCancel}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          {isLoading ? (
            <ActivityIndicator size="large" color={colors.primary} accessibilityLabel="Carregando" />
          ) : (
            <>
              <TouchableOpacity style={styles.confirmButton} onPress={onConfirm}>
                <Text style={styles.confirmText}>{confirmLabel}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
                <Text style={styles.cancelText}>{cancelLabel}</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: colors.overlay,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    padding: 24,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontFamily: fonts.bold,
  },
  message: {
    marginTop: 8,
    marginBottom: 24,
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fonts.regular,
  },
  confirmButton: {
    alignItems: 'center',
    paddingVertical: 15,
    borderRadius: 10,
    backgroundColor: colors.primary,
  },
  confirmText: {
    color: colors.onPrimary,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
  cancelButton: {
    alignItems: 'center',
    marginTop: 8,
    paddingVertical: 15,
  },
  cancelText: {
    color: colors.primary,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
});

export default ConfirmModal;

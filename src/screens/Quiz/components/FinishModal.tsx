import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

interface FinishModalProps {
  isVisible: boolean;
  unansweredCount: number;
  onCancel: () => void;
  onConfirm: () => void;
}

const FinishModal: React.FC<FinishModalProps> = ({ isVisible, unansweredCount, onCancel, onConfirm }) => {
  const styles = useThemedStyles(createStyles);
  const message = unansweredCount === 0
    ? 'Você respondeu todas as questões.'
    : unansweredCount === 1
      ? 'Falta 1 questão sem resposta. Ela não vai pontuar.'
      : `Faltam ${unansweredCount} questões sem resposta. Elas não vão pontuar.`;

  return (
    <Modal animationType="fade" transparent visible={isVisible} onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Finalizar o quiz?</Text>
          <Text style={styles.message}>{message}</Text>

          <TouchableOpacity style={styles.confirmButton} onPress={onConfirm}>
            <Text style={styles.confirmText}>Ver meu resultado</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
            <Text style={styles.cancelText}>Continuar respondendo</Text>
          </TouchableOpacity>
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

export default FinishModal;

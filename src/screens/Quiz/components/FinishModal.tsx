import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';

interface FinishModalProps {
  isVisible: boolean;
  unansweredCount: number;
  onCancel: () => void;
  onConfirm: () => void;
}

const FinishModal: React.FC<FinishModalProps> = ({ isVisible, unansweredCount, onCancel, onConfirm }) => {
  const message = unansweredCount === 0
    ? 'You answered every question.'
    : `You still have ${unansweredCount} unanswered question${unansweredCount > 1 ? 's' : ''}. They will count as wrong.`;

  return (
    <Modal animationType="fade" transparent visible={isVisible} onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Finish quiz?</Text>
          <Text style={styles.message}>{message}</Text>

          <TouchableOpacity style={styles.confirmButton} onPress={onConfirm}>
            <Text style={styles.confirmText}>See my result</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
            <Text style={styles.cancelText}>Keep answering</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  card: {
    width: '100%',
    maxWidth: 400,
    padding: 24,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
  title: {
    color: '#333333',
    fontSize: 18,
    fontFamily: 'Montserrat_700Bold',
  },
  message: {
    marginTop: 8,
    marginBottom: 24,
    color: '#666666',
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Nunito_400Regular',
  },
  confirmButton: {
    alignItems: 'center',
    paddingVertical: 15,
    borderRadius: 10,
    backgroundColor: '#21BDCA',
  },
  confirmText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'Montserrat_600SemiBold',
  },
  cancelButton: {
    alignItems: 'center',
    marginTop: 8,
    paddingVertical: 15,
  },
  cancelText: {
    color: '#21BDCA',
    fontSize: 14,
    fontFamily: 'Montserrat_600SemiBold',
  },
});

export default FinishModal;

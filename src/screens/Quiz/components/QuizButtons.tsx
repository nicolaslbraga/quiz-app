import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface QuizButtonsProps {
  isFirst: boolean;
  isLast: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onFinish: () => void;
}

const QuizButtons: React.FC<QuizButtonsProps> = ({ isFirst, isLast, onPrevious, onNext, onFinish }) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bottomButtons, { paddingBottom: insets.bottom + 16 }]}>
      <TouchableOpacity
        style={[styles.previousButton, isFirst && styles.disabledButton]}
        onPress={onPrevious}
        disabled={isFirst}
      >
        <Text style={[styles.buttonText, styles.previousText, isFirst && styles.disabledText]}>Previous</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.nextButton} onPress={isLast ? onFinish : onNext}>
        <Text style={styles.buttonText}>{isLast ? 'Finish' : 'Next'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  bottomButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
  },
  nextButton: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 15,
    backgroundColor: '#21BDCA',
  },
  previousButton: {
    flex: 1,
    marginRight: 8,
    borderRadius: 10,
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
    borderColor: '#21BDCA',
    borderWidth: 1,
  },
  disabledButton: {
    borderColor: '#CCCCCC',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Montserrat_600SemiBold',
    textAlign: 'center',
  },
  previousText: {
    color: '#21BDCA',
  },
  disabledText: {
    color: '#CCCCCC',
  },
});

export default QuizButtons;

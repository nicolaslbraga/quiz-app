import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

interface QuizButtonsProps {
  isFirst: boolean;
  isLast: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onFinish: () => void;
}

const QuizButtons: React.FC<QuizButtonsProps> = ({ isFirst, isLast, onPrevious, onNext, onFinish }) => {
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bottomButtons, { paddingBottom: insets.bottom + 16 }]}>
      <TouchableOpacity
        style={[styles.previousButton, isFirst && styles.disabledButton]}
        onPress={onPrevious}
        disabled={isFirst}
      >
        <Text style={[styles.buttonText, styles.previousText, isFirst && styles.disabledText]}>Anterior</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.nextButton} onPress={isLast ? onFinish : onNext}>
        <Text style={styles.buttonText}>{isLast ? 'Finalizar' : 'Próxima'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  bottomButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
  },
  nextButton: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 15,
    backgroundColor: colors.primary,
  },
  previousButton: {
    flex: 1,
    marginRight: 8,
    borderRadius: 10,
    paddingVertical: 15,
    backgroundColor: colors.surface,
    borderColor: colors.primary,
    borderWidth: 1,
  },
  disabledButton: {
    borderColor: colors.disabled,
  },
  buttonText: {
    color: colors.onPrimary,
    fontSize: 14,
    fontFamily: fonts.semiBold,
    textAlign: 'center',
  },
  previousText: {
    color: colors.primary,
  },
  disabledText: {
    color: colors.disabled,
  },
});

export default QuizButtons;

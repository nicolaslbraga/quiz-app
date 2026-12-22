import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import type { QuizAnswers } from '../../../navigation/types';
import { useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

interface QuestionNavigatorProps {
  answers: QuizAnswers;
  currentIndex: number;
  onSelect: (index: number) => void;
}

const QuestionNavigator: React.FC<QuestionNavigatorProps> = ({ answers, currentIndex, onSelect }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.container}>
      {answers.map((answer, index) => {
        const isAnswered = answer !== null;
        const isCurrent = index === currentIndex;

        return (
          <TouchableOpacity
            key={index}
            style={[styles.item, isAnswered && styles.answered, isCurrent && styles.current]}
            onPress={() => onSelect(index)}
            accessibilityRole="button"
            accessibilityLabel={`Questão ${index + 1}, ${isAnswered ? 'respondida' : 'não respondida'}`}
            accessibilityState={{ selected: isCurrent }}
          >
            <Text style={[styles.text, isAnswered && styles.answeredText]}>{index + 1}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  item: {
    flexGrow: 1,
    flexBasis: 26,
    maxWidth: 44,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.track,
    backgroundColor: colors.track,
  },
  answered: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  current: {
    borderColor: colors.text,
  },
  text: {
    color: colors.textSecondary,
    fontSize: 13,
    fontFamily: fonts.semiBold,
  },
  answeredText: {
    color: colors.onPrimary,
  },
});

export default QuestionNavigator;

import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import type { QuizAnswers } from '../../../navigation/types';

interface QuestionNavigatorProps {
  answers: QuizAnswers;
  currentIndex: number;
  onSelect: (index: number) => void;
}

const QuestionNavigator: React.FC<QuestionNavigatorProps> = ({ answers, currentIndex, onSelect }) => {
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
            accessibilityLabel={`Question ${index + 1}, ${isAnswered ? 'answered' : 'not answered'}`}
            accessibilityState={{ selected: isCurrent }}
          >
            <Text style={[styles.text, isAnswered && styles.answeredText]}>{index + 1}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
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
    borderColor: '#F2F2F2',
    backgroundColor: '#F2F2F2',
  },
  answered: {
    borderColor: '#21BDCA',
    backgroundColor: '#21BDCA',
  },
  current: {
    borderColor: '#333333',
  },
  text: {
    color: '#666666',
    fontSize: 13,
    fontFamily: 'Montserrat_600SemiBold',
  },
  answeredText: {
    color: '#FFFFFF',
  },
});

export default QuestionNavigator;

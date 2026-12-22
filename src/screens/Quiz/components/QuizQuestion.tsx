import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import type { QuizOption } from '../../../api/quizzes';
import { useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

type QuizQuestionProps = {
  question: string;
  imageUrl: string | null;
  options: QuizOption[];
  selectedOption: number | null;
  handleOptionPress: (optionId: number) => void;
};

const QuizQuestion = ({ question, imageUrl, options, selectedOption, handleOptionPress }: QuizQuestionProps) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.questionContainer}>
      <Text style={styles.title}>{question}</Text>
      {imageUrl !== null && (
        <View style={styles.containerImage}>
          <Image style={styles.image} source={{ uri: imageUrl }} />
        </View>
      )}
      <View style={styles.questionItems}>
        {options.map((option) => (
          <TouchableOpacity
            key={option.id}
            style={[
              styles.optionButton,
              selectedOption === option.id ? styles.selectedOption : null,
            ]}
            onPress={() => handleOptionPress(option.id)}
          >
            <View
              style={[
                styles.optionIndicator,
                selectedOption === option.id ? styles.selectedOptionIndicator : null,
              ]}
            />
            <Text style={styles.optionText}>{option.option}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  questionContainer: {
    marginTop: 16,
    paddingBottom: 16,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.semiBold,
  },
  containerImage: {
    marginTop: 16,
    width: '100%',
    height: 150,
    borderRadius: 10,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  questionItems: {
    marginTop: 16,
    gap: 12,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.surface,
    elevation: 4,
    shadowColor: colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    backgroundColor: colors.surface,
  },
  optionIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectedOption: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  selectedOptionIndicator: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  optionText: {
    color: colors.text,
    fontSize: 14,
    fontFamily: fonts.medium,
  },
});

export default QuizQuestion;

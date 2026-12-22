import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';

type QuizQuestionProps = {
  question: string;
  imageUrl: string;
  options: { id: number; option: string; isCorrect: boolean }[];
  selectedOption: number | null;
  handleOptionPress: (optionId: number) => void;
};

const QuizQuestion = ({ question, imageUrl, options, selectedOption, handleOptionPress }: QuizQuestionProps) => {
  return (
    <View style={styles.questionContainer}>
      <Text style={styles.title}>{question}</Text>
      <View style={styles.containerImage}>
        <Image style={styles.image} source={{ uri: imageUrl }} />
      </View>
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

const styles = StyleSheet.create({
  questionContainer: {
    marginTop: 16,
    paddingBottom: 16,
  },
  title: {
    color: '#333333',
    fontSize: 16,
    fontFamily: 'Montserrat_600SemiBold',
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
    borderColor: '#FFFFFF',
    elevation: 4,
    shadowColor: '#00000029',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    backgroundColor: '#FFFFFF',
  },
  optionIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 16,
    borderWidth: 1,
    borderColor: '#b8b8b8',
  },
  selectedOption: {
    borderColor: '#21BDCA',
    backgroundColor: '#E1F1F2',
  },
  selectedOptionIndicator: {
    borderColor: '#21BDCA',
    backgroundColor: '#21BDCA',
  },
  optionText: {
    color: '#333333',
    fontSize: 14,
    fontFamily: 'Montserrat_500Medium',
  },
});

export default QuizQuestion;

import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Star from '../../../assets/icons/Star';
import { useProgress } from '../../../progress/ProgressContext';
import { useTheme, useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

const STARS = [1, 2, 3, 4, 5];

const QuizRating = ({ quizId }: { quizId: number }) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { ratings, rateQuiz } = useProgress();
  const rating = ratings[quizId] ?? 0;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{rating > 0 ? 'Sua avaliação' : 'O que achou deste quiz?'}</Text>
      <View style={styles.stars}>
        {STARS.map((star) => (
          <TouchableOpacity
            key={star}
            style={styles.star}
            onPress={() => rateQuiz(quizId, star)}
            accessibilityRole="button"
            accessibilityLabel={`Avaliar com ${star} ${star === 1 ? 'estrela' : 'estrelas'}`}
            accessibilityState={{ selected: star === rating }}
          >
            <Star size={32} color={star <= rating ? undefined : colors.disabled} />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  card: {
    alignItems: 'center',
    marginTop: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.divider,
    borderRadius: 10,
    backgroundColor: colors.surface,
  },
  title: {
    color: colors.text,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
  stars: {
    flexDirection: 'row',
    marginTop: 4,
  },
  star: {
    padding: 6,
  },
});

export default QuizRating;

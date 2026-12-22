import { useState } from 'react';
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
  const [isSaving, setSaving] = useState(false);
  const [hasError, setHasError] = useState(false);
  const rating = ratings[quizId] ?? 0;

  const handleRate = async (star: number) => {
    setSaving(true);
    setHasError(false);
    try {
      await rateQuiz(quizId, star);
    } catch (error) {
      console.warn('Could not save the rating', error);
      setHasError(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{rating > 0 ? 'Sua avaliação' : 'O que achou deste quiz?'}</Text>
      <View style={styles.stars}>
        {STARS.map((star) => (
          <TouchableOpacity
            key={star}
            style={styles.star}
            onPress={() => handleRate(star)}
            disabled={isSaving}
            accessibilityRole="button"
            accessibilityLabel={`Avaliar com ${star} ${star === 1 ? 'estrela' : 'estrelas'}`}
            accessibilityState={{ selected: star === rating }}
          >
            <Star size={32} color={star <= rating ? undefined : colors.disabled} />
          </TouchableOpacity>
        ))}
      </View>
      {hasError && (
        <Text style={styles.error} accessibilityRole="alert">Não foi possível salvar. Tente de novo.</Text>
      )}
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
  error: {
    marginTop: 4,
    color: colors.wrong,
    fontSize: 13,
    fontFamily: fonts.regular,
  },
  star: {
    padding: 6,
  },
});

export default QuizRating;

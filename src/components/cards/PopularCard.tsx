import { View, Text, StyleSheet, TouchableWithoutFeedback } from 'react-native';
import Star from '../../assets/icons/Star';
import QuizIcon from './QuizIcon';
import { useThemedStyles } from '../../theme/ThemeContext';
import type { Colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

interface PopularCardProps {
  title: string;
  icon?: string;
  svg: string | null;
  color: string;
  /** Hidden while nobody rated the quiz. */
  averageRating: number | null;
  countQuestions?: number;
  onPress: () => void;
}

const PopularCard: React.FC<PopularCardProps> = ({ title, icon, svg, color, averageRating, countQuestions, onPress }) => {
  const styles = useThemedStyles(createStyles);
  const rating = averageRating?.toFixed(1).replace('.', ',');

  return (
    <TouchableWithoutFeedback onPress={onPress}>
      <View style={styles.popularCard}>
        <QuizIcon icon={icon} svg={svg} color={color} />

        <View style={styles.textAlignment}>
          <Text style={styles.titlePopularCard}>{title}</Text>
          <Text style={styles.subTitlePopularCard}>{`${countQuestions} ${countQuestions === 1 ? 'questão' : 'questões'}`}</Text>
        </View>

        {rating !== undefined && (
          <View style={styles.alingmentStar} accessible accessibilityLabel={`Nota média: ${rating} de 5`}>
            <Star />
            <Text style={styles.rate}>{rating}</Text>
          </View>
        )}
      </View>
    </TouchableWithoutFeedback >
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  popularCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: '4%',
    borderRadius: 10,
    elevation: 4,
    shadowColor: colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    backgroundColor: colors.surface,
  },
  textAlignment: {
    flex: 1,
    marginLeft: 16,
  },
  titlePopularCard: {
    marginBottom: 8,
    color: colors.text,
    fontSize: 14,
    lineHeight: 17.07,
    fontFamily: fonts.semiBold,
  },
  subTitlePopularCard: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 16.37,
    fontFamily: fonts.regular,
  },
  rate: {
    color: colors.text,
    fontSize: 14,
    fontFamily: fonts.regular,
  },
  alingmentStar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});

export default PopularCard;

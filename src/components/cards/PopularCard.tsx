import { View, Text, StyleSheet, TouchableWithoutFeedback } from 'react-native';
import Star from '../../assets/icons/Star';
import Computer from '../../assets/icons/Computer';
import Soccer from '../../assets/icons/Soccer';
import Music from '../../assets/icons/Music';
import Book from '../../assets/icons/Book';
import Megaphone from '../../assets/icons/Megaphone';
import { useThemedStyles } from '../../theme/ThemeContext';
import type { Colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

interface PopularCardProps {
  title: string;
  icon?: string;
  color?: string;
  /** Hidden while nobody rated the quiz. */
  averageRating: number | null;
  countQuestions?: number;
  onPress: () => void;
}

const PopularCard: React.FC<PopularCardProps> = ({ title, icon, color, averageRating, countQuestions, onPress }) => {
  const styles = useThemedStyles(createStyles);
  const rating = averageRating?.toFixed(1).replace('.', ',');

  return (
    <TouchableWithoutFeedback onPress={onPress}>
      <View style={styles.popularCard}>
        <View style={[styles.popularIcon, { backgroundColor: color }]}>
          {icon === 'computer' && <Computer />}
          {icon === 'soccer' && <Soccer />}
          {icon === 'music' && <Music />}
          {icon === 'book' && <Book color='#FFFFFF' />}
          {icon === 'megaphone' && <Megaphone color='#FFFFFF' />}
        </View>

        <View style={styles.textAlignment}>
          <Text style={styles.titlePopularCard}>{title}</Text>
          <Text style={styles.subTitlePopularCard}>{countQuestions} questões</Text>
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
  popularIcon: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 50,
    height: 50,
    borderRadius: 10,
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

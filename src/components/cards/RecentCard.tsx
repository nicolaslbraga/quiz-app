import { View, Text, StyleSheet, TouchableWithoutFeedback } from 'react-native';
import Book from '../../assets/icons/Book';
import Computer from '../../assets/icons/Computer';
import Megaphone from '../../assets/icons/Megaphone';
import Music from '../../assets/icons/Music';
import Soccer from '../../assets/icons/Soccer';
import QuizIcon from './QuizIcon';
import ProgressBar from '../progress/ProgressBar';
import { useTheme, useThemedStyles } from '../../theme/ThemeContext';
import type { Colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

interface RecentCardProps {
  title: string;
  subTitle: string;
  progress: number;
  icon?: string;
  svg: string | null;
  color: string;
  handlePress: () => void;
}

const RecentCard: React.FC<RecentCardProps> = ({ title, subTitle, icon, svg, color, progress, handlePress }) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  return (
    <TouchableWithoutFeedback onPress={handlePress}>
      <View style={styles.recentCard}>
        {svg ? (
          <QuizIcon svg={svg} color={color} size={40} />
        ) : (
          <View style={styles.recentIcon}>
            {icon === 'book' && <Book fill={colors.iconSurface} />}
            {icon === 'megaphone' && <Megaphone />}
            {icon === 'computer' && <Computer />}
            {icon === 'soccer' && <Soccer />}
            {icon === 'music' && <Music />}
          </View>
        )}
        <Text style={styles.titleRecentCard}>{title}</Text>
        <Text style={styles.subTitleRecentCard}>{subTitle}</Text>
        <ProgressBar progress={progress} />
      </View>
    </TouchableWithoutFeedback>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  recentCard: {
    flex: 1,
    padding: 16,
    marginTop: 16,
    borderRadius: 10,
    backgroundColor: colors.surfaceMuted,
  },
  recentIcon: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 40,
    height: 40,
    elevation: 4,
    shadowColor: colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    borderRadius: 10,
    backgroundColor: colors.iconSurface,
  },
  titleRecentCard: {
    marginTop: 16,
    marginBottom: 8,
    color: colors.text,
    fontSize: 14,
    lineHeight: 17.07,
    fontFamily: fonts.semiBold,
  },
  subTitleRecentCard: {
    marginBottom: 16,
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 16.37,
    fontFamily: fonts.regular,
  },
});

export default RecentCard;

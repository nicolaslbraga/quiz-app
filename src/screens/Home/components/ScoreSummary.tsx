import { ImageBackground, View, Text, StyleSheet } from 'react-native';
import CircularProgress from '../../../components/progress/CircularProgress';
import { useProgress } from '../../../progress/ProgressContext';
import { getScoreMessage, toPercentage } from '../../../utils/score';
import { useTheme, useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

const image = require('../../../assets/images/goodResult.png');

const ScoreSummary = () => {
  const { isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { results } = useProgress();

  const correct = results.reduce((sum, { correctCount }) => sum + correctCount, 0);
  const total = results.reduce((sum, result) => sum + result.total, 0);
  const percentage = toPercentage(correct, total);
  const hasResults = results.length > 0;

  return (
    <ImageBackground source={image} resizeMode="cover" style={styles.image} imageStyle={{ opacity: isDark ? 0.08 : 1 }}>
      <View style={styles.content}>
        <CircularProgress progress={percentage} />

        <View style={styles.titleScoreSummaryContainer}>
          <Text style={styles.titleScoreSummary}>{hasResults ? getScoreMessage(percentage) : 'Vamos começar?'}</Text>
          <Text style={styles.subTitleScoreSummary}>
            {hasResults
              ? `Média de acertos em ${results.length} ${results.length === 1 ? 'quiz finalizado' : 'quizzes finalizados'}`
              : 'Finalize um quiz para ver sua média de acertos'}
          </Text>
        </View>
      </View>
    </ImageBackground>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  image: {
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: colors.primarySoft,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    padding: 16,
  },
  titleScoreSummaryContainer: {
    flex: 1,
  },
  titleScoreSummary: {
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.bold,
  },
  subTitleScoreSummary: {
    marginTop: 8,
    color: colors.text,
    fontSize: 12,
    lineHeight: 18,
    fontFamily: fonts.regular,
  },
});

export default ScoreSummary;

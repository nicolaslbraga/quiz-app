import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import RecentCard from '../../../components/cards/RecentCard';
import Quizzes from '../../../../data/Quizzes.json';
import { useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

const recentQuizzes = Quizzes.filter((quiz) => quiz.isRecent);

const RecentQuiz = () => {
  const styles = useThemedStyles(createStyles);
  const navigation = useNavigation();

  return (
    <View style={styles.recentQuiz}>
      <Text style={styles.titleRecentQuiz}>Quizzes recentes</Text>
      <View style={styles.cards}>
        {recentQuizzes.map((quiz) => (
          <RecentCard
            key={quiz.id}
            title={quiz.title}
            subTitle="50% concluído"
            progress={50}
            icon={quiz.icon}
            color={quiz.color}
            handlePress={() => navigation.navigate('Details', { cardId: quiz.id })}
          />
        ))}
      </View>
    </View>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  recentQuiz: {
    paddingTop: 24,
  },
  titleRecentQuiz: {
    color: colors.textMuted,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
  cards: {
    flexDirection: 'row',
    gap: 16,
  },
});

export default RecentQuiz;

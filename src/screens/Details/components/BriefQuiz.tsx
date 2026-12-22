import { View, Text, StyleSheet } from 'react-native';
import Sheet from '../../../assets/icons/Sheet';
import Clock from '../../../assets/icons/Clock';
import { useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

interface BriefQuizProps {
  pointsPerQuestion: number;
  durationInMinutes: number;
  countQuestions: number;
}

const BriefQuiz: React.FC<BriefQuizProps> = ({ pointsPerQuestion, durationInMinutes, countQuestions }) => {
  const styles = useThemedStyles(createStyles);

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (hours === 0) {
      return `${remainingMinutes} min`;
    } else if (remainingMinutes === 0) {
      return `${hours} h`;
    } else {
      return `${hours} h ${remainingMinutes} min`;
    }
  };

  return (
    <View style={styles.briefQuiz}>
      <Text style={styles.titleBriefQuiz}>Sobre este quiz</Text>
      <View style={styles.briefCard}>
        <View style={styles.iconBrief}>
          <Sheet />
        </View>

        <View style={styles.text}>
          <Text style={styles.titleBrief}>{`${countQuestions} ${countQuestions === 1 ? 'questão' : 'questões'}`}</Text>
          <Text style={styles.subTitleBrief}>{pointsPerQuestion} pontos por resposta certa</Text>
        </View>
      </View>

      <View style={styles.briefCard}>
        <View style={styles.iconBrief}>
          <Clock />
        </View>

        <View style={styles.text}>
          <Text style={styles.titleBrief}>{formatDuration(durationInMinutes)}</Text>
          <Text style={styles.subTitleBrief}>Duração total do quiz</Text>
        </View>
      </View>
    </View>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  briefQuiz: {
    marginTop: '8%',
  },
  titleBriefQuiz: {
    color: colors.text,
    fontSize: 16,
    lineHeight: 17.07,
    fontFamily: fonts.semiBold,
  },
  briefCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginTop: '4%',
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
  iconBrief: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 50,
    height: 50,
    borderRadius: 50,
    backgroundColor: colors.accentSoft,
  },
  text: {
    flex: 1,
    marginLeft: 16,
  },
  titleBrief: {
    marginBottom: 8,
    color: colors.text,
    fontSize: 14,
    lineHeight: 17.07,
    fontFamily: fonts.semiBold,
  },
  subTitleBrief: {
    color: colors.textMuted,
    lineHeight: 16.37,
    fontSize: 12,
    fontFamily: fonts.regular,
  }
});

export default BriefQuiz;

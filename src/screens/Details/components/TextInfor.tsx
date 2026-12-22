import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

interface TextInforProps {
  quizId: number;
  pointsPerQuestion: number;
}

const TextInfor: React.FC<TextInforProps> = ({ pointsPerQuestion, quizId }) => {
  const styles = useThemedStyles(createStyles);
  const navigation = useNavigation();

  const handleGetStarted = (quizId: number) => {
    navigation.navigate('Quiz', { quizId });
  };

  return (
    <View style={styles.container}>
      <View style={styles.textInfor}>
        <Text style={styles.titleTextInfor}>
          Leia com atenção antes de começar
        </Text>

        <View style={styles.listItemContainer}>
          <Text style={styles.bullet}>•</Text>
          <Text style={styles.listItem}>Cada resposta certa vale {pointsPerQuestion} pontos. Resposta errada ou em branco não pontua.</Text>
        </View>
        <View style={styles.listItemContainer}>
          <Text style={styles.bullet}>•</Text>
          <Text style={styles.listItem}>Toque em uma opção para responder. Você pode voltar e trocar a resposta até finalizar.</Text>
        </View>
        <View style={styles.listItemContainer}>
          <Text style={styles.bullet}>•</Text>
          <Text style={styles.listItem}>O resultado aparece só no final, quando você finaliza ou quando o tempo acaba.</Text>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => handleGetStarted(quizId)}
        >
          <Text style={styles.buttonText}>Começar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  listItemContainer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 16,
  },
  bullet: {
    color: colors.text,
    fontSize: 24,
  },
  listItem: {
    flex: 1,
    color: colors.textSecondary,
    fontSize: 14,
    fontFamily: fonts.regular,
  },
  textInfor: {
    marginTop: '4%',
  },
  titleTextInfor: {
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.semiBold,
  },
  buttonContainer: {
    marginTop: '15%',
    marginBottom: '10%',
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    paddingVertical: 15,
    backgroundColor: colors.primary,
  },
  buttonText: {
    color: colors.onPrimary,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
});

export default TextInfor;

import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import QuizIcon from '../../../components/cards/QuizIcon';
import TextField from '../../../components/form/TextField';
import { useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';
import SvgField from './SvgField';
import { getQuizErrors, isQuestionComplete, MAX_QUESTIONS, QUIZ_STYLES, type QuizDraft } from '../quizDraft';

interface QuizFieldsProps {
  draft: QuizDraft;
  /** The errors only appear after the first attempt to save. */
  showErrors: boolean;
  onChange: (change: Partial<QuizDraft>) => void;
  onOpenQuestion: (key: number) => void;
  onAddQuestion: () => void;
}

const QuizFields: React.FC<QuizFieldsProps> = ({ draft, showErrors, onChange, onOpenQuestion, onAddQuestion }) => {
  const styles = useThemedStyles(createStyles);
  const errors = getQuizErrors(draft);

  return (
    <>
      <TextField
        label="Nome do quiz"
        value={draft.title}
        onChangeText={(title) => onChange({ title })}
        error={showErrors ? errors.title : undefined}
        maxLength={60}
      />

      <Text style={styles.label}>Visual</Text>
      <View style={styles.icons} accessibilityRole="radiogroup">
        {QUIZ_STYLES.map(({ icon, color, label }) => (
          <TouchableOpacity
            key={icon}
            style={[styles.icon, draft.svg === null && icon === draft.icon && styles.iconSelected]}
            onPress={() => onChange({ icon, color, svg: null })}
            accessibilityRole="radio"
            accessibilityState={{ checked: draft.svg === null && icon === draft.icon }}
            accessibilityLabel={label}
          >
            <QuizIcon icon={icon} color={color} />
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          style={[styles.icon, draft.svg !== null && styles.iconSelected]}
          onPress={() => onChange({ svg: draft.svg ?? '' })}
          accessibilityRole="radio"
          accessibilityState={{ checked: draft.svg !== null }}
          accessibilityLabel="Meu SVG"
        >
          <View style={styles.svgTile}>
            <Text style={styles.svgText}>SVG</Text>
          </View>
        </TouchableOpacity>
      </View>
      {draft.svg !== null && (
        <SvgField
          svg={draft.svg}
          color={draft.color}
          error={showErrors ? errors.svg : undefined}
          onChangeSvg={(svg) => onChange({ svg })}
          onChangeColor={(color) => onChange({ color })}
        />
      )}

      <View style={styles.numbers}>
        <View style={styles.number}>
          <TextField
            label="Pontos por acerto"
            value={draft.points}
            onChangeText={(points) => onChange({ points })}
            error={showErrors ? errors.points : undefined}
            keyboardType="number-pad"
            maxLength={4}
          />
        </View>
        <View style={styles.number}>
          <TextField
            label="Duração (min)"
            value={draft.duration}
            onChangeText={(duration) => onChange({ duration })}
            error={showErrors ? errors.duration : undefined}
            keyboardType="number-pad"
            maxLength={3}
          />
        </View>
      </View>

      <Text style={styles.label}>{`Perguntas (${draft.questions.length})`}</Text>
      {draft.questions.map((question, index) => {
        const isMarked = showErrors && !isQuestionComplete(question);
        return (
          <TouchableOpacity
            key={question.key}
            style={[styles.question, isMarked && styles.questionError]}
            onPress={() => onOpenQuestion(question.key)}
            accessibilityRole="button"
          >
            <Text style={styles.questionText} numberOfLines={2}>
              {`${index + 1}. ${question.question.trim() || 'Pergunta sem texto'}`}
            </Text>
            {isMarked && <Text style={styles.error}>Incompleta</Text>}
          </TouchableOpacity>
        );
      })}
      {showErrors && errors.questions !== undefined && <Text style={styles.error}>{errors.questions}</Text>}

      {draft.questions.length < MAX_QUESTIONS && (
        <TouchableOpacity style={styles.button} onPress={onAddQuestion} accessibilityRole="button">
          <Text style={styles.buttonText}>Adicionar pergunta</Text>
        </TouchableOpacity>
      )}
    </>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  label: {
    marginBottom: 8,
    color: colors.text,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
  icons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
    marginLeft: -4,
  },
  icon: {
    padding: 3,
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: 15,
  },
  iconSelected: {
    borderColor: colors.primary,
  },
  svgTile: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: 10,
  },
  svgText: {
    color: colors.text,
    fontSize: 13,
    fontFamily: fonts.semiBold,
  },
  numbers: {
    flexDirection: 'row',
    gap: 16,
  },
  number: {
    flex: 1,
  },
  question: {
    gap: 4,
    marginBottom: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.divider,
    borderRadius: 10,
    backgroundColor: colors.surface,
  },
  questionError: {
    borderColor: colors.wrong,
  },
  questionText: {
    color: colors.text,
    fontSize: 14,
    fontFamily: fonts.regular,
  },
  error: {
    color: colors.wrong,
    fontSize: 13,
    fontFamily: fonts.regular,
  },
  button: {
    marginTop: 8,
    padding: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
  },
  buttonText: {
    color: colors.text,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
});

export default QuizFields;

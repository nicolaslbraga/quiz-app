import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import TextField from '../../../components/form/TextField';
import { useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';
import { createOption, getQuestionErrors, MAX_OPTIONS, MIN_OPTIONS, type QuestionDraft } from '../quizDraft';

interface QuestionEditorProps {
  question: QuestionDraft;
  /** The errors only appear after the first attempt to save. */
  showErrors: boolean;
  onChange: (question: QuestionDraft) => void;
  onDelete: () => void;
}

const QuestionEditor: React.FC<QuestionEditorProps> = ({ question, showErrors, onChange, onDelete }) => {
  const styles = useThemedStyles(createStyles);
  const { options, correctKey } = question;
  const errors = getQuestionErrors(question);

  const changeOption = (key: number, text: string) =>
    onChange({ ...question, options: options.map((item) => (item.key === key ? { ...item, option: text } : item)) });

  const removeOption = (key: number) =>
    onChange({
      ...question,
      options: options.filter((item) => item.key !== key),
      correctKey: correctKey === key ? null : correctKey,
    });

  return (
    <>
      <TextField
        label="Pergunta"
        value={question.question}
        onChangeText={(text) => onChange({ ...question, question: text })}
        error={showErrors ? errors.question : undefined}
        maxLength={500}
        multiline
      />
      <TextField
        label="Endereço da imagem (opcional)"
        value={question.imageUrl}
        onChangeText={(imageUrl) => onChange({ ...question, imageUrl })}
        error={showErrors ? errors.imageUrl : undefined}
        placeholder="https://"
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={2000}
      />

      <Text style={styles.title}>Opções</Text>
      <Text style={styles.hint}>Toque no círculo para marcar a resposta certa.</Text>
      {options.map(({ key, option }, index) => {
        const isCorrect = key === correctKey;
        return (
          <View key={key} style={styles.option}>
            <TouchableOpacity
              style={[styles.radio, isCorrect && styles.radioSelected]}
              onPress={() => onChange({ ...question, correctKey: key })}
              hitSlop={12}
              accessibilityRole="radio"
              accessibilityState={{ checked: isCorrect }}
              accessibilityLabel={`Opção ${index + 1} é a certa`}
            >
              {isCorrect && <View style={styles.radioDot} />}
            </TouchableOpacity>
            <View style={styles.optionField}>
              <TextField
                label={`Opção ${index + 1}`}
                value={option}
                onChangeText={(text) => changeOption(key, text)}
                maxLength={200}
              />
            </View>
            {options.length > MIN_OPTIONS && (
              <TouchableOpacity
                onPress={() => removeOption(key)}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={`Apagar opção ${index + 1}`}
              >
                <Text style={styles.remove}>Apagar</Text>
              </TouchableOpacity>
            )}
          </View>
        );
      })}
      {showErrors && errors.options !== undefined && <Text style={styles.error}>{errors.options}</Text>}

      {options.length < MAX_OPTIONS && (
        <TouchableOpacity
          style={styles.button}
          onPress={() => onChange({ ...question, options: [...options, createOption()] })}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>Adicionar opção</Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity style={styles.delete} onPress={onDelete} accessibilityRole="button">
        <Text style={styles.remove}>Apagar pergunta</Text>
      </TouchableOpacity>
    </>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  title: {
    marginTop: 8,
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.semiBold,
  },
  hint: {
    marginTop: 4,
    marginBottom: 16,
    color: colors.textMuted,
    fontSize: 13,
    fontFamily: fonts.regular,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  optionField: {
    flex: 1,
  },
  radio: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 12,
  },
  radioSelected: {
    borderColor: colors.correct,
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.correct,
  },
  remove: {
    color: colors.wrong,
    fontSize: 13,
    fontFamily: fonts.semiBold,
  },
  error: {
    marginBottom: 16,
    color: colors.wrong,
    fontSize: 13,
    fontFamily: fonts.regular,
  },
  button: {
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
  delete: {
    marginTop: 8,
    padding: 15,
    alignItems: 'center',
  },
});

export default QuestionEditor;

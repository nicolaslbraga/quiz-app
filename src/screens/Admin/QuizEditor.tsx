import { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { usePreventRemove, type NavigationAction } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createQuiz, deleteQuiz, fetchEditableQuiz, updateQuiz } from '../../api/quizEditor';
import BackHeader from '../../components/BackHeader';
import ConfirmModal from '../../components/ConfirmModal';
import LoadStatus from '../../components/LoadStatus';
import Screen from '../../components/Screen';
import SubmitButton from '../../components/form/SubmitButton';
import { useSubmit } from '../../components/form/useSubmit';
import type { RootStackParamList } from '../../navigation/types';
import { useRefreshQuizzes } from '../../quizzes/QuizzesContext';
import { useThemedStyles } from '../../theme/ThemeContext';
import type { Colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import QuestionEditor from './components/QuestionEditor';
import QuizFields from './components/QuizFields';
import { createDraft, createQuestion, getQuizErrors, toDraft, toQuiz, type QuizDraft } from './quizDraft';

type QuizEditorProps = NativeStackScreenProps<RootStackParamList, 'QuizEditor'>;
type Dialog = 'leave' | 'delete' | 'deleting' | 'deleteError';

/** Creates a quiz or, with a quizId, edits an existing one. */
const QuizEditor = ({ route, navigation }: QuizEditorProps) => {
  const { quizId } = route.params;
  const [initialDraft, setInitialDraft] = useState(() => (quizId === undefined ? createDraft() : null));
  const [hasError, setHasError] = useState(false);

  const load = useCallback(() => {
    if (quizId === undefined) {
      return;
    }
    setHasError(false);
    fetchEditableQuiz(quizId)
      .then((quiz) => setInitialDraft(toDraft(quiz)))
      .catch((error) => {
        console.warn('Could not load the quiz', error);
        setHasError(true);
      });
  }, [quizId]);

  useEffect(load, [load]);

  if (!initialDraft) {
    return (
      <Screen>
        <BackHeader title="Editar quiz" />
        <LoadStatus errorTitle={hasError ? 'Não foi possível carregar o quiz' : undefined} onRetry={load} />
      </Screen>
    );
  }

  return <QuizEditorForm quizId={quizId} initialDraft={initialDraft} navigation={navigation} />;
};

interface QuizEditorFormProps {
  quizId?: number;
  initialDraft: QuizDraft;
  navigation: QuizEditorProps['navigation'];
}

const QuizEditorForm = ({ quizId, initialDraft, navigation }: QuizEditorFormProps) => {
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const refreshQuizzes = useRefreshQuizzes();
  const [draft, setDraft] = useState(initialDraft);
  /** Key of the question being edited. null = the quiz itself. */
  const [openKey, setOpenKey] = useState<number | null>(null);
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const leaveActionRef = useRef<NavigationAction | null>(null);
  const canLeaveRef = useRef(false);

  const openIndex = draft.questions.findIndex(({ key }) => key === openKey);
  const openQuestion = draft.questions[openIndex];

  const change = (values: Partial<QuizDraft>) => setDraft((current) => ({ ...current, ...values }));

  const leave = () => {
    canLeaveRef.current = true;
    navigation.goBack();
  };

  const { isSubmitting, error, handleSubmit } = useSubmit(async () => {
    const quiz = toQuiz(draft);
    if (quizId === undefined) {
      await createQuiz(quiz);
    } else {
      await updateQuiz(quizId, quiz);
    }
    refreshQuizzes();
    leave();
  });

  // Going back closes the question first. In the quiz, it warns before losing the changes.
  usePreventRemove(openQuestion !== undefined || draft !== initialDraft, ({ data }) => {
    if (canLeaveRef.current) {
      navigation.dispatch(data.action);
    } else if (openQuestion) {
      setOpenKey(null);
    } else if (!isSubmitting) {
      leaveActionRef.current = data.action;
      setDialog('leave');
    }
  });

  const submit = () => {
    setWasSubmitted(true);
    if (Object.values(getQuizErrors(draft)).every((message) => message === undefined)) {
      handleSubmit();
    }
  };

  const addQuestion = () => {
    const question = createQuestion();
    change({ questions: [...draft.questions, question] });
    setOpenKey(question.key);
  };

  const handleLeave = () => {
    setDialog(null);
    canLeaveRef.current = true;
    if (leaveActionRef.current) {
      navigation.dispatch(leaveActionRef.current);
    }
  };

  const handleDelete = async () => {
    if (quizId === undefined) {
      return;
    }
    setDialog('deleting');
    try {
      await deleteQuiz(quizId);
      setDialog(null);
      refreshQuizzes();
      leave();
    } catch (failure) {
      console.warn('Could not delete the quiz', failure);
      setDialog('deleteError');
    }
  };

  const deleteDialog = {
    title: 'Apagar este quiz?',
    message: 'O histórico, as avaliações e os quizzes em andamento de todos os usuários neste quiz também serão apagados. Não dá para desfazer.',
    confirmLabel: 'Apagar quiz',
    cancelLabel: 'Cancelar',
    onConfirm: handleDelete,
  };
  const dialogs = {
    leave: {
      title: 'Sair sem salvar?',
      message: 'As mudanças que você fez serão perdidas.',
      confirmLabel: 'Sair sem salvar',
      cancelLabel: 'Continuar editando',
      onConfirm: handleLeave,
    },
    delete: deleteDialog,
    deleting: { ...deleteDialog, isLoading: true },
    deleteError: {
      ...deleteDialog,
      title: 'Não foi possível apagar',
      message: 'Confira sua conexão e tente de novo.',
      confirmLabel: 'Tentar de novo',
    },
  };

  const title = quizId === undefined ? 'Novo quiz' : 'Editar quiz';

  return (
    <Screen>
      <BackHeader title={openQuestion ? `Pergunta ${openIndex + 1}` : title} />
      <KeyboardAvoidingView style={styles.container} behavior="padding">
        <ScrollView
          // A new scroll for each form, so it always opens at the top.
          key={openQuestion?.key ?? 'quiz'}
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {openQuestion ? (
            <>
              <QuestionEditor
                question={openQuestion}
                showErrors={wasSubmitted}
                onChange={(question) =>
                  change({ questions: draft.questions.map((item) => (item.key === question.key ? question : item)) })
                }
                onDelete={() => {
                  change({ questions: draft.questions.filter(({ key }) => key !== openQuestion.key) });
                  setOpenKey(null);
                }}
              />
              <SubmitButton label="Voltar ao quiz" onPress={() => setOpenKey(null)} />
            </>
          ) : (
            <View pointerEvents={isSubmitting ? 'none' : 'auto'}>
              <QuizFields
                draft={draft}
                showErrors={wasSubmitted}
                onChange={change}
                onOpenQuestion={setOpenKey}
                onAddQuestion={addQuestion}
              />
              <View style={styles.submit}>
                <SubmitButton label="Salvar quiz" error={error} isSubmitting={isSubmitting} onPress={submit} />
              </View>
              {quizId !== undefined && (
                <TouchableOpacity style={styles.delete} onPress={() => setDialog('delete')} accessibilityRole="button">
                  <Text style={styles.deleteText}>Apagar quiz</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <ConfirmModal isVisible={dialog !== null} {...dialogs[dialog ?? 'leave']} onCancel={() => setDialog(null)} />
    </Screen>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  container: {
    flex: 1,
  },
  submit: {
    marginTop: 24,
  },
  delete: {
    marginTop: 8,
    padding: 15,
    alignItems: 'center',
  },
  deleteText: {
    color: colors.wrong,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
});

export default QuizEditor;

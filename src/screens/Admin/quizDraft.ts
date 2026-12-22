import type { EditableQuestion, EditableQuiz } from '../../api/quizEditor';

/** The quiz while it is being edited. The keys only identify the items on the screen. */
export interface OptionDraft {
  key: number;
  id?: number;
  option: string;
}

export interface QuestionDraft {
  key: number;
  id?: number;
  question: string;
  imageUrl: string;
  options: OptionDraft[];
  /** Key of the correct option. null while it was not chosen. */
  correctKey: number | null;
}

export interface QuizDraft {
  title: string;
  icon: string;
  color: string;
  /** The admin's own picture. null = uses the icon. */
  svg: string | null;
  points: string;
  duration: string;
  questions: QuestionDraft[];
}

/** Each icon has its own colors, so it goes with a background that suits it. */
export const QUIZ_STYLES = [
  { icon: 'book', color: '#6FD0D7', label: 'Livro' },
  { icon: 'megaphone', color: '#5372E7', label: 'Megafone' },
  { icon: 'computer', color: '#FFE3BE', label: 'Computador' },
  { icon: 'soccer', color: '#EAEEFF', label: 'Futebol' },
  { icon: 'music', color: '#F6E5E5', label: 'Música' },
];

/** Backgrounds for the admin's own picture. */
export const SVG_COLORS = [
  { value: '#6FD0D7', label: 'Turquesa' },
  { value: '#5372E7', label: 'Azul' },
  { value: '#7A5CD6', label: 'Roxo' },
  { value: '#1B7A43', label: 'Verde' },
  { value: '#C93735', label: 'Vermelho' },
  { value: '#FFE3BE', label: 'Laranja claro' },
  { value: '#EAEEFF', label: 'Azul claro' },
  { value: '#F6E5E5', label: 'Rosa claro' },
];

export const MAX_SVG_LENGTH = 20_000;
export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 6;
export const MAX_QUESTIONS = 100;
const MAX_POINTS = 1000;
const MAX_DURATION = 180;

let lastKey = 0;
const createKey = () => (lastKey += 1);

export const createOption = (): OptionDraft => ({ key: createKey(), option: '' });

export const createQuestion = (): QuestionDraft => ({
  key: createKey(),
  question: '',
  imageUrl: '',
  options: Array.from({ length: 4 }, createOption),
  correctKey: null,
});

export const createDraft = (): QuizDraft => ({
  title: '',
  icon: QUIZ_STYLES[0].icon,
  color: QUIZ_STYLES[0].color,
  svg: null,
  points: '10',
  duration: '10',
  questions: [],
});

const toQuestionDraft = ({ id, question, imageUrl, options }: EditableQuestion): QuestionDraft => {
  const drafts = options.map((option) => ({ key: createKey(), id: option.id, option: option.option }));
  const correctIndex = options.findIndex(({ isCorrect }) => isCorrect);
  return {
    key: createKey(),
    id,
    question,
    imageUrl: imageUrl ?? '',
    options: drafts,
    correctKey: drafts[correctIndex]?.key ?? null,
  };
};

export const toDraft = (quiz: EditableQuiz): QuizDraft => ({
  title: quiz.title,
  icon: quiz.icon,
  color: quiz.color,
  svg: quiz.svg,
  points: String(quiz.pointsPerQuestion),
  duration: String(quiz.durationInMinutes),
  questions: quiz.questions.map(toQuestionDraft),
});

export const toQuiz = (draft: QuizDraft): EditableQuiz => ({
  title: draft.title.trim(),
  icon: draft.icon,
  color: draft.color,
  svg: draft.svg?.trim() ?? null,
  pointsPerQuestion: Number(draft.points),
  durationInMinutes: Number(draft.duration),
  questions: draft.questions.map(({ id, question, imageUrl, options, correctKey }) => ({
    id,
    question: question.trim(),
    imageUrl: imageUrl.trim() || null,
    options: options.map((option) => ({
      id: option.id,
      option: option.option.trim(),
      isCorrect: option.key === correctKey,
    })),
  })),
});

const getNumberError = (value: string, max: number) =>
  /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= max ? undefined : `De 1 a ${max}.`;

// The API checks the same rules. Here they say what is missing and where.
export const getQuestionErrors = ({ question, imageUrl, options, correctKey }: QuestionDraft) => {
  const texts = options.map(({ option }) => option.trim().toLowerCase());
  let optionsError: string | undefined;
  if (texts.some((text) => !text)) {
    optionsError = 'Preencha ou apague as opções vazias.';
  } else if (new Set(texts).size !== texts.length) {
    optionsError = 'Há opções repetidas.';
  } else if (correctKey === null) {
    optionsError = 'Marque a resposta certa.';
  }

  return {
    question: question.trim() ? undefined : 'Digite a pergunta.',
    imageUrl: /^(https:\/\/\S+)?$/.test(imageUrl.trim()) ? undefined : 'Use um endereço que comece com https://',
    options: optionsError,
  };
};

export const isQuestionComplete = (question: QuestionDraft) =>
  Object.values(getQuestionErrors(question)).every((error) => error === undefined);

export const getQuizErrors = ({ title, svg, points, duration, questions }: QuizDraft) => {
  let questionsError: string | undefined;
  if (questions.length === 0) {
    questionsError = 'Adicione pelo menos uma pergunta.';
  } else if (!questions.every(isQuestionComplete)) {
    questionsError = 'Complete as perguntas marcadas.';
  }

  return {
    title: title.trim() ? undefined : 'Digite o nome do quiz.',
    svg: svg === null || /<svg[\s\S]*<\/svg>/.test(svg) ? undefined : 'Cole o código completo, de <svg até </svg>.',
    points: getNumberError(points, MAX_POINTS),
    duration: getNumberError(duration, MAX_DURATION),
    questions: questionsError,
  };
};

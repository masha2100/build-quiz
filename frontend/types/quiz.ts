export type QuestionType = 'BOOLEAN' | 'INPUT' | 'CHECKBOX';

export interface QuestionInput {
  text: string;
  type: QuestionType;
  options?: string[];
  correctAnswer: string | string[];
}

export interface QuizInput {
  title: string;
  questions: QuestionInput[];
}

export interface QuizListItem {
  id: string;
  title: string;
  createdAt: string;
  questionCount: number;
}

export interface QuestionDetail {
  id: string;
  text: string;
  type: QuestionType;
  options: string[] | null;
  correctAnswer: string | string[];
}

export interface QuizDetail {
  id: string;
  title: string;
  createdAt: string;
  questions: QuestionDetail[];
}

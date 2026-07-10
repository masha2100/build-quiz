export type QuestionType = 'BOOLEAN' | 'INPUT' | 'CHECKBOX';

export interface IncomingQuestion {
  text: string;
  type: QuestionType;
  options?: string[];
  correctAnswer: string | string[];
}

export interface IncomingQuiz {
  title: string;
  questions: IncomingQuestion[];
}

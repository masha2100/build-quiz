import { QuizDetail, QuizInput, QuizListItem } from '../types/quiz';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = 'Request failed.';
    try {
      const body = await res.json();
      message = body.error || message;
    } catch {
      // ignore JSON parse errors on empty bodies
    }
    throw new Error(message);
  }
  if (res.status === 204) {
    return undefined as unknown as T;
  }
  return res.json();
}

export async function createQuiz(data: QuizInput): Promise<QuizDetail> {
  const res = await fetch(`${API_URL}/quizzes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse<QuizDetail>(res);
}

export async function getQuizzes(): Promise<QuizListItem[]> {
  const res = await fetch(`${API_URL}/quizzes`);
  return handleResponse<QuizListItem[]>(res);
}

export async function getQuiz(id: string): Promise<QuizDetail> {
  const res = await fetch(`${API_URL}/quizzes/${id}`);
  return handleResponse<QuizDetail>(res);
}

export async function deleteQuiz(id: string): Promise<void> {
  const res = await fetch(`${API_URL}/quizzes/${id}`, { method: 'DELETE' });
  return handleResponse<void>(res);
}

import { api } from '@/lib/api-client';
import { completionListSchema, completionSchema, type Completion } from '../schemas/workout-schema';

export type CompletionRange = {
  from: string;
  to: string;
};

function exerciseCompletionsPath(workoutId: string, exerciseId: string): string {
  return `/workouts/${encodeURIComponent(workoutId)}/exercises/${encodeURIComponent(exerciseId)}/completions`;
}

export function completeExercise(workoutId: string, exerciseId: string): Promise<Completion> {
  return api.post(exerciseCompletionsPath(workoutId, exerciseId), completionSchema);
}

// Desfaz só a conclusão de hoje; a API responde 404 se não houver nada para desfazer.
export function undoCompletion(workoutId: string, exerciseId: string): Promise<void> {
  return api.delete(`${exerciseCompletionsPath(workoutId, exerciseId)}/today`);
}

export function listMyCompletions(range: CompletionRange): Promise<Completion[]> {
  return api.get('/completions/me', completionListSchema, range);
}

// Instrutor e admin: conclusões de um aluno (a API exige o papel de equipe).
export function listStudentCompletions(
  studentId: string,
  range: CompletionRange,
): Promise<Completion[]> {
  return api.get('/completions', completionListSchema, { studentId, ...range });
}

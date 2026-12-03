import { api } from '@/lib/api-client';
import { sessionListSchema, sessionSchema, type Session } from '../schemas/session-schema';
import type { CompletionRange } from './completions-service';

function sessionPath(sessionId: string, action: 'pause' | 'resume' | 'finish'): string {
  return `/sessions/${encodeURIComponent(sessionId)}/${action}`;
}

export function startSession(workoutId: string): Promise<Session> {
  return api.post(`/workouts/${encodeURIComponent(workoutId)}/sessions`, sessionSchema);
}

// Treino em aberto (em andamento ou pausado) do aluno, de qualquer ficha; `null` se não houver.
export function getOpenSession(): Promise<Session | null> {
  return api.get('/sessions/me/open', sessionSchema.nullable());
}

export function pauseSession(sessionId: string): Promise<Session> {
  return api.post(sessionPath(sessionId, 'pause'), sessionSchema);
}

export function resumeSession(sessionId: string): Promise<Session> {
  return api.post(sessionPath(sessionId, 'resume'), sessionSchema);
}

export function finishSession(sessionId: string): Promise<Session> {
  return api.post(sessionPath(sessionId, 'finish'), sessionSchema);
}

export function listMySessions(range: CompletionRange): Promise<Session[]> {
  return api.get('/sessions/me', sessionListSchema, range);
}

// Instrutor e admin: treinos de um aluno (a API exige o papel de equipe).
export function listStudentSessions(studentId: string, range: CompletionRange): Promise<Session[]> {
  return api.get('/sessions', sessionListSchema, { studentId, ...range });
}

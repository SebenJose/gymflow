import { describe, expect, it } from 'vitest';
import type { Completion, Session } from '@/features/workouts';
import type { AttendedClass } from '../schemas/attendance-schema';
import { sliceActivity } from './period-slice';

function completion(completedOn: string): Completion {
  return {
    id: completedOn,
    studentId: 's1',
    workoutId: 'w1',
    exerciseId: 'e1',
    workoutName: 'Treino A',
    exerciseName: 'Supino',
    sets: 3,
    reps: 10,
    loadKg: null,
    completedSets: [],
    notes: null,
    completedOn,
    completedAt: `${completedOn}T12:00:00.000Z`,
  };
}

function session(startedAt: string): Session {
  return {
    id: startedAt,
    studentId: 's1',
    workoutId: 'w1',
    workoutName: 'Treino A',
    status: 'finished',
    startedAt,
    pausedAt: null,
    pausedSeconds: 0,
    finishedAt: startedAt,
    durationSeconds: 60,
  };
}

function lesson(startsAt: string): AttendedClass {
  return {
    id: startsAt,
    attended: true,
    class: { id: 'c', name: 'Yoga', startsAt, instructor: null, room: null },
  };
}

describe('sliceActivity', () => {
  it('mantém só o que é do primeiro dia do período em diante, no dia da academia', () => {
    const sliced = sliceActivity(
      {
        completions: [completion('2026-11-30'), completion('2026-12-01')],
        sessions: [session('2026-12-01T02:00:00.000Z'), session('2026-12-01T12:00:00.000Z')],
        // 01/12 às 01:00 UTC ainda é 30/11 em São Paulo.
        classes: [lesson('2026-12-01T01:00:00.000Z'), lesson('2026-12-02T21:00:00.000Z')],
      },
      '2026-12-01',
    );
    expect(sliced.completions.map((item) => item.completedOn)).toEqual(['2026-12-01']);
    expect(sliced.sessions).toHaveLength(1);
    expect(sliced.classes.map((item) => item.id)).toEqual(['2026-12-02T21:00:00.000Z']);
  });
});

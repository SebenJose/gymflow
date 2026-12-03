import { describe, expect, it } from 'vitest';
import type { Assessment } from '../schemas/assessment-schema';
import { toAssessmentPayload } from './assessment-payload';
import { describeMeasures, summarizeAssessments } from './assessment-summary';

function assessment(overrides: Partial<Assessment>): Assessment {
  return {
    id: 'a1',
    studentId: 's1',
    assessor: null,
    assessedOn: '2026-03-10',
    weightKg: 72.5,
    bodyFatPercent: null,
    notes: null,
    nextAssessmentOn: null,
    createdAt: '2026-03-10T12:00:00.000Z',
    ...overrides,
  };
}

describe('summarizeAssessments', () => {
  it('usa a avaliação mais recente para a última e a próxima', () => {
    const summary = summarizeAssessments([
      assessment({ assessedOn: '2026-03-10', nextAssessmentOn: '2026-05-10' }),
      assessment({ assessedOn: '2026-01-10', nextAssessmentOn: '2026-03-10' }),
    ]);

    expect(summary).toEqual({ lastOn: '2026-03-10', nextOn: '2026-05-10' });
  });

  it('fica vazio sem avaliações', () => {
    expect(summarizeAssessments([])).toEqual({ lastOn: undefined, nextOn: undefined });
  });
});

describe('describeMeasures', () => {
  it('mostra o peso e, se houver, o percentual de gordura', () => {
    expect(describeMeasures(assessment({}))).toBe('72,5 kg');
    expect(describeMeasures(assessment({ bodyFatPercent: 18 }))).toBe('72,5 kg · 18% de gordura');
  });
});

describe('toAssessmentPayload', () => {
  it('converte vírgula e deixa os opcionais vazios fora do corpo', () => {
    expect(
      toAssessmentPayload('s1', {
        assessedOn: '2026-03-10',
        weightKg: '72,5',
        bodyFatPercent: '',
        notes: '',
        nextAssessmentOn: '2026-05-10',
      }),
    ).toEqual({
      studentId: 's1',
      assessedOn: '2026-03-10',
      weightKg: 72.5,
      nextAssessmentOn: '2026-05-10',
    });
  });
});

import { describe, expect, it } from 'vitest';
import type { Plan } from '../schemas/plan-schema';
import { mergeSavedPlans, type SavedPlan } from './merge-saved-plans';

function makePlan(overrides: Partial<Plan>): Plan {
  return {
    id: 'plan-1',
    name: 'Mensal',
    description: null,
    monthlyPriceCents: 14990,
    durationMonths: 1,
    status: 'active',
    benefits: [],
    isFeatured: false,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

function savedEntry(plan: Plan, savedAfterRequest: number): [string, SavedPlan] {
  return [plan.id, { plan, savedAfterRequest }];
}

const NO_REMOVALS: ReadonlySet<string> = new Set();

describe('mergeSavedPlans: valor salvo', () => {
  it('vence uma carga pedida antes do salvamento', () => {
    const loaded = makePlan({ name: 'Antigo' });
    const saved = makePlan({ name: 'Novo' });
    const result = mergeSavedPlans(
      { requestedSeq: 1, plans: [loaded] },
      new Map([savedEntry(saved, 1)]),
      NO_REMOVALS,
    );
    expect(result).toEqual([saved]);
  });

  it('é substituído por uma carga pedida depois do salvamento', () => {
    const loaded = makePlan({ name: 'Atualizado no servidor' });
    const saved = makePlan({ name: 'Novo' });
    const result = mergeSavedPlans(
      { requestedSeq: 2, plans: [loaded] },
      new Map([savedEntry(saved, 1)]),
      NO_REMOVALS,
    );
    expect(result).toEqual([loaded]);
  });
});

describe('mergeSavedPlans: planos criados e removidos', () => {
  it('anexa um plano criado que ainda não está na carga', () => {
    const created = makePlan({ id: 'plan-2', name: 'Anual', durationMonths: 12 });
    const result = mergeSavedPlans(
      { requestedSeq: 1, plans: [] },
      new Map([savedEntry(created, 1)]),
      NO_REMOVALS,
    );
    expect(result).toEqual([created]);
  });

  it('não duplica o plano criado quando a carga passa a trazê-lo', () => {
    const created = makePlan({ id: 'plan-2', name: 'Anual' });
    const result = mergeSavedPlans(
      { requestedSeq: 2, plans: [created] },
      new Map([savedEntry(created, 1)]),
      NO_REMOVALS,
    );
    expect(result).toEqual([created]);
  });

  it('retira os planos excluídos', () => {
    const kept = makePlan({ id: 'plan-1' });
    const removed = makePlan({ id: 'plan-2' });
    const result = mergeSavedPlans(
      { requestedSeq: 1, plans: [kept, removed] },
      new Map(),
      new Set(['plan-2']),
    );
    expect(result).toEqual([kept]);
  });
});

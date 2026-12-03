import { describe, expect, it } from 'vitest';
import type { Plan } from '../schemas/plan-schema';
import { statusToggle } from './plan-status';

const plan: Plan = {
  id: 'p1',
  name: 'Mensal',
  description: null,
  monthlyPriceCents: 12990,
  durationMonths: 1,
  status: 'draft',
  benefits: [],
  isFeatured: false,
  createdAt: '2026-03-01T00:00:00.000Z',
  updatedAt: '2026-03-01T00:00:00.000Z',
};

describe('statusToggle', () => {
  it('publica o rascunho, desativa o ativo e reativa o inativo', () => {
    expect(statusToggle(plan)).toMatchObject({ next: 'active', label: 'Publicar' });
    expect(statusToggle({ ...plan, status: 'active' })).toMatchObject({ next: 'inactive' });
    expect(statusToggle({ ...plan, status: 'inactive' })).toMatchObject({ next: 'active' });
  });
});

import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import type { Clock } from '../../common/clock/clock.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import type { Plan } from '../plans/entities/plan.entity.js';
import { PlanStatus } from '../plans/plan-status.js';
import type { PlansService } from '../plans/plans.service.js';
import type { Subscription } from './entities/subscription.entity.js';
import { SubscriptionChangesService } from './subscription-changes.service.js';
import type { Invoice } from './entities/invoice.entity.js';
import { InvoiceStatus, SubscriptionStatus } from './subscription-status.js';
import type { SubscriptionsRepository } from './subscriptions.repository.js';

describe('SubscriptionChangesService', () => {
  const admin: AuthUser = { id: 'a1', role: UserRole.Admin };
  const now = new Date('2026-11-15T15:00:00Z');
  // Plano novo, de 12 meses; o atual custa 149,90 e começou em 05/08.
  const integral = {
    id: 'p2',
    name: 'Integral',
    status: PlanStatus.Active,
    monthlyPriceCents: 21990,
    durationMonths: 12,
  } as Plan;

  const repository = {
    findById: vi.fn<SubscriptionsRepository['findById']>(),
    replacePlan: vi.fn<SubscriptionsRepository['replacePlan']>(),
  };
  const plansService = { findOne: vi.fn<PlansService['findOne']>() };
  const clock: Clock = { now: () => now, today: () => '2026-11-15' };
  // Os mocks cobrem só os métodos que o service chama.
  const service = new SubscriptionChangesService(
    repository as unknown as SubscriptionsRepository,
    plansService as unknown as PlansService,
    clock,
  );

  // Mensalidades no dia 5; a de novembro (mês corrente) está em aberto.
  const invoices = (prepaidDecember = false): Invoice[] =>
    [
      ['2026-10-05', InvoiceStatus.Paid],
      ['2026-11-05', InvoiceStatus.Pending],
      ['2026-12-05', prepaidDecember ? InvoiceStatus.Paid : InvoiceStatus.Pending],
      ['2027-01-05', InvoiceStatus.Pending],
    ].map(([dueDate, status]) => ({ id: dueDate, dueDate, amountCents: 14990, status }) as Invoice);
  const current = (status: SubscriptionStatus, prepaid = false): Subscription =>
    ({
      id: 'sub1',
      studentId: 's1',
      planId: 'p1',
      unitId: 'u2',
      status,
      startDate: '2026-08-05',
      monthlyPriceCents: 14990,
      plan: { id: 'p1', name: 'Performance' },
      invoices: invoices(prepaid),
    }) as Subscription;
  const replaced = { id: 'sub2' } as Subscription;

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('prévia: diferença dos 20 dias que faltam até o próximo vencimento', async () => {
    repository.findById.mockResolvedValue(current(SubscriptionStatus.Active));
    plansService.findOne.mockResolvedValue(integral);

    const preview = await service.previewPlanChange(admin, 'sub1', 'p2');

    expect(preview.quote).toEqual({
      nextDueDate: '2026-12-05',
      prorationCents: 4667,
      firstInvoiceCents: 26657,
    });
    expect(repository.replacePlan).not.toHaveBeenCalled();
  });

  it('troca: plano novo desde hoje, vencimentos no mesmo dia e a diferença na primeira', async () => {
    repository.findById
      .mockResolvedValueOnce(current(SubscriptionStatus.Suspended))
      .mockResolvedValueOnce(replaced);
    plansService.findOne.mockResolvedValue(integral);
    repository.replacePlan.mockResolvedValue({ outcome: 'replaced', id: 'sub2' });

    await expect(service.changePlan(admin, 'sub1', 'p2')).resolves.toBe(replaced);
    const [change, data, invoices] = repository.replacePlan.mock.calls[0] ?? [];
    expect(change).toEqual({ id: 'sub1', changedAt: now, today: '2026-11-15' });
    expect(data).toMatchObject({
      studentId: 's1',
      planId: 'p2',
      unitId: 'u2',
      status: SubscriptionStatus.Suspended,
      startDate: '2026-11-15',
      endDate: '2027-12-05',
      monthlyPriceCents: 21990,
    });
    expect(invoices).toHaveLength(12);
    expect(invoices?.[0]).toEqual({ dueDate: '2026-12-05', amountCents: 26657 });
    expect(invoices?.[1]).toEqual({ dueDate: '2027-01-05', amountCents: 21990 });
  });

  it('404 para matrícula inexistente', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(service.changePlan(admin, 'x', 'p2')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('409 para matrícula cancelada e para o mesmo plano', async () => {
    repository.findById.mockResolvedValue(current(SubscriptionStatus.Cancelled));
    await expect(service.changePlan(admin, 'sub1', 'p2')).rejects.toBeInstanceOf(ConflictException);

    repository.findById.mockResolvedValue(current(SubscriptionStatus.Active));
    await expect(service.changePlan(admin, 'sub1', 'p1')).rejects.toBeInstanceOf(ConflictException);
    expect(repository.replacePlan).not.toHaveBeenCalled();
  });

  it('409 com mensalidade futura já paga: o acerto fica com a recepção', async () => {
    repository.findById.mockResolvedValue(current(SubscriptionStatus.Active, true));

    await expect(service.previewPlanChange(admin, 'sub1', 'p2')).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(plansService.findOne).not.toHaveBeenCalled();
  });

  it('400 para plano que não está ativo', async () => {
    repository.findById.mockResolvedValue(current(SubscriptionStatus.Active));
    plansService.findOne.mockResolvedValue({ id: 'p3', status: PlanStatus.Inactive } as Plan);

    await expect(service.changePlan(admin, 'sub1', 'p3')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(repository.replacePlan).not.toHaveBeenCalled();
  });

  it('traduz unidade desativada (400) e cancelamento concorrente (409)', async () => {
    repository.findById.mockResolvedValue(current(SubscriptionStatus.Active));
    plansService.findOne.mockResolvedValue(integral);
    repository.replacePlan.mockResolvedValueOnce({ outcome: 'inactive-unit' });

    await expect(service.changePlan(admin, 'sub1', 'p2')).rejects.toBeInstanceOf(
      BadRequestException,
    );

    repository.replacePlan.mockResolvedValueOnce({ outcome: 'already-cancelled' });
    await expect(service.changePlan(admin, 'sub1', 'p2')).rejects.toBeInstanceOf(ConflictException);
  });
});

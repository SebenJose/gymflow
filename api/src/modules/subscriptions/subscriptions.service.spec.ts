import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import type { Clock } from '../../common/clock/clock.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import type { Plan } from '../plans/entities/plan.entity.js';
import { PlanStatus } from '../plans/plan-status.js';
import type { PlansService } from '../plans/plans.service.js';
import type { Unit } from '../units/entities/unit.entity.js';
import type { UnitsService } from '../units/units.service.js';
import type { User } from '../users/entities/user.entity.js';
import type { UsersService } from '../users/users.service.js';
import type { Invoice } from './entities/invoice.entity.js';
import type { Subscription } from './entities/subscription.entity.js';
import { SubscriptionSituation } from './subscription-situation.js';
import { InvoiceStatus, SubscriptionStatus } from './subscription-status.js';
import type { SubscriptionsRepository } from './subscriptions.repository.js';
import { SubscriptionsService } from './subscriptions.service.js';

describe('SubscriptionsService', () => {
  const student: AuthUser = { id: 's1', role: UserRole.Student };
  const otherStudent: AuthUser = { id: 's2', role: UserRole.Student };
  const admin: AuthUser = { id: 'a1', role: UserRole.Admin };
  const quarterly = { id: 'p1', monthlyPriceCents: 9990, durationMonths: 3 } as Plan;
  const downtown = { id: 'u2', isActive: true } as Unit;
  const withCpf = { id: 's1', cpf: '12345678909' } as User;
  const withoutCpf = { id: 's1', cpf: null } as User;
  const now = new Date('2026-01-31T15:00:00Z');

  const repository = {
    findById: vi.fn<SubscriptionsRepository['findById']>(),
    findAll: vi.fn<SubscriptionsRepository['findAll']>(),
    findPage: vi.fn<SubscriptionsRepository['findPage']>(),
    summarize: vi.fn<SubscriptionsRepository['summarize']>(),
    findByStudent: vi.fn<SubscriptionsRepository['findByStudent']>(),
    createWithInvoices: vi.fn<SubscriptionsRepository['createWithInvoices']>(),
    updateStatus: vi.fn<SubscriptionsRepository['updateStatus']>(),
    replacePlan: vi.fn<SubscriptionsRepository['replacePlan']>(),
    findInvoiceById: vi.fn<SubscriptionsRepository['findInvoiceById']>(),
    markInvoicePaid: vi.fn<SubscriptionsRepository['markInvoicePaid']>(),
  };
  const plansService = { findOne: vi.fn<PlansService['findOne']>() };
  const unitsService = { findActiveOrDefault: vi.fn<UnitsService['findActiveOrDefault']>() };
  const usersService = { findById: vi.fn<UsersService['findById']>() };
  const clock: Clock = { now: () => now, today: () => '2026-01-31' };
  // Os mocks cobrem só os métodos que o service chama.
  const service = new SubscriptionsService(
    repository as unknown as SubscriptionsRepository,
    plansService as unknown as PlansService,
    unitsService as unknown as UnitsService,
    usersService as unknown as UsersService,
    clock,
  );

  const subscriptionWith = (status: SubscriptionStatus, studentId = student.id): Subscription =>
    ({ id: 'sub1', studentId, status }) as Subscription;
  const invoiceWith = (status: InvoiceStatus): Invoice => ({ id: 'inv1', status }) as Invoice;
  const uniqueViolation = new QueryFailedError(
    'INSERT',
    [],
    Object.assign(new Error('duplicate key'), { code: '23505' }),
  );

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('subscribe', () => {
    const enrollment = { planId: 'p1', unitId: 'u2' };

    beforeEach(() => {
      usersService.findById.mockResolvedValue(withCpf);
      plansService.findOne.mockResolvedValue(quarterly);
      unitsService.findActiveOrDefault.mockResolvedValue(downtown);
    });

    it('cria a matrícula na unidade com o preço do plano e uma mensalidade por mês', async () => {
      repository.createWithInvoices.mockResolvedValue('sub1');
      repository.findById.mockResolvedValue(subscriptionWith(SubscriptionStatus.Active));

      await service.subscribe(student, enrollment);

      expect(plansService.findOne).toHaveBeenCalledWith(student, 'p1');
      expect(unitsService.findActiveOrDefault).toHaveBeenCalledWith(student, 'u2');
      expect(repository.createWithInvoices).toHaveBeenCalledWith(
        {
          studentId: 's1',
          planId: 'p1',
          unitId: 'u2',
          status: SubscriptionStatus.Active,
          startDate: '2026-01-31',
          endDate: '2026-04-30',
          monthlyPriceCents: 9990,
        },
        [
          { dueDate: '2026-01-31', amountCents: 9990 },
          { dueDate: '2026-02-28', amountCents: 9990 },
          { dueDate: '2026-03-31', amountCents: 9990 },
        ],
      );
    });

    it('sem unidade informada, pede a padrão', async () => {
      repository.createWithInvoices.mockResolvedValue('sub1');
      repository.findById.mockResolvedValue(subscriptionWith(SubscriptionStatus.Active));

      await service.subscribe(student, { planId: 'p1' });

      expect(unitsService.findActiveOrDefault).toHaveBeenCalledWith(student, undefined);
    });

    it('lança 400 quando o aluno não tem CPF', async () => {
      usersService.findById.mockResolvedValue(withoutCpf);

      await expect(service.subscribe(student, enrollment)).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(repository.createWithInvoices).not.toHaveBeenCalled();
    });

    it('propaga o 404 de plano inexistente ou desativado', async () => {
      plansService.findOne.mockRejectedValue(new NotFoundException());

      await expect(service.subscribe(student, enrollment)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(repository.createWithInvoices).not.toHaveBeenCalled();
    });

    it('propaga o 404 de unidade inexistente ou desativada', async () => {
      unitsService.findActiveOrDefault.mockRejectedValue(new NotFoundException());

      await expect(service.subscribe(student, enrollment)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(repository.createWithInvoices).not.toHaveBeenCalled();
    });

    it('lança 400 se a unidade for desativada antes da gravação', async () => {
      repository.createWithInvoices.mockResolvedValue(null);

      await expect(service.subscribe(student, enrollment)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('lança 409 quando o aluno já tem matrícula aberta', async () => {
      repository.createWithInvoices.mockRejectedValue(uniqueViolation);

      await expect(service.subscribe(student, enrollment)).rejects.toBeInstanceOf(
        ConflictException,
      );
    });
  });

  describe('lista do admin', () => {
    // Hoje é 2026-01-31: vencida antes de 2026-01-01 é inadimplência.
    const cutoffs = { today: '2026-01-31', overdueBefore: '2026-01-01' };
    const withInvoices = (dueDate: string): Subscription =>
      ({
        id: 'sub1',
        status: SubscriptionStatus.Active,
        invoices: [{ status: InvoiceStatus.Pending, dueDate }],
      }) as Subscription;

    it('classifica cada matrícula pelas mensalidades, com o corte de hoje', async () => {
      repository.findAll.mockResolvedValue([
        withInvoices('2026-01-15'),
        withInvoices('2025-12-01'),
      ]);

      const items = await service.findAll({ unitId: 'u1' });

      expect(repository.findAll).toHaveBeenCalledWith({ unitId: 'u1' }, cutoffs);
      expect(items.map((item) => item.situation)).toEqual([
        SubscriptionSituation.Pending,
        SubscriptionSituation.Overdue,
      ]);
    });

    it('devolve a página classificada e o total', async () => {
      repository.findPage.mockResolvedValue([[withInvoices('2026-02-28')], 41]);

      const page = await service.findPage({}, { page: 3, pageSize: 20 });

      expect(repository.findPage).toHaveBeenCalledWith({}, cutoffs, { page: 3, pageSize: 20 });
      expect(page.total).toBe(41);
      expect(page.items[0]?.situation).toBe(SubscriptionSituation.Active);
    });

    it('resume contando as canceladas dos últimos 30 dias', async () => {
      const summary = { active: 3, pending: 1, overdue: 1, cancelledRecently: 2 };
      repository.summarize.mockResolvedValue(summary);

      await expect(service.summarize({ planId: 'p1' })).resolves.toBe(summary);
      expect(repository.summarize).toHaveBeenCalledWith(
        { planId: 'p1' },
        cutoffs,
        new Date('2026-01-01T15:00:00Z'),
      );
    });
  });

  describe('findOne', () => {
    it('devolve a própria matrícula ao aluno', async () => {
      repository.findById.mockResolvedValue(subscriptionWith(SubscriptionStatus.Active));

      await expect(service.findOne(student, 'sub1')).resolves.toMatchObject({ id: 'sub1' });
    });

    it('responde 404 para matrícula de outro aluno', async () => {
      repository.findById.mockResolvedValue(subscriptionWith(SubscriptionStatus.Active));

      await expect(service.findOne(otherStudent, 'sub1')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('admin vê qualquer matrícula', async () => {
      repository.findById.mockResolvedValue(subscriptionWith(SubscriptionStatus.Active));

      await expect(service.findOne(admin, 'sub1')).resolves.toMatchObject({ id: 'sub1' });
    });
  });

  describe('hasActiveSubscription', () => {
    // Hoje é 2026-01-31 no relógio dos testes.
    const withPeriod = (
      status: SubscriptionStatus,
      startDate: string,
      endDate: string,
    ): Subscription =>
      ({ id: 'sub1', studentId: student.id, status, startDate, endDate }) as Subscription;

    it('false quando o aluno não tem matrícula', async () => {
      repository.findByStudent.mockResolvedValue([]);

      await expect(service.hasActiveSubscription('s1')).resolves.toBe(false);
      expect(repository.findByStudent).toHaveBeenCalledWith('s1');
    });

    it.each([SubscriptionStatus.Suspended, SubscriptionStatus.Cancelled])(
      'false com matrícula %s, mesmo dentro da vigência',
      async (status) => {
        repository.findByStudent.mockResolvedValue([
          withPeriod(status, '2026-01-01', '2026-04-01'),
        ]);

        await expect(service.hasActiveSubscription('s1')).resolves.toBe(false);
      },
    );

    it('true com matrícula ativa dentro da vigência, inclusive nos dias das pontas', async () => {
      const active = SubscriptionStatus.Active;
      repository.findByStudent.mockResolvedValueOnce([
        withPeriod(active, '2026-01-01', '2026-04-01'),
      ]);
      repository.findByStudent.mockResolvedValueOnce([
        withPeriod(active, '2026-01-31', '2026-02-28'),
      ]);
      repository.findByStudent.mockResolvedValueOnce([
        withPeriod(active, '2025-12-31', '2026-01-31'),
      ]);

      await expect(service.hasActiveSubscription('s1')).resolves.toBe(true);
      await expect(service.hasActiveSubscription('s1')).resolves.toBe(true);
      await expect(service.hasActiveSubscription('s1')).resolves.toBe(true);
    });

    it('false com matrícula ativa fora da vigência (vencida ou ainda não iniciada)', async () => {
      const active = SubscriptionStatus.Active;
      repository.findByStudent.mockResolvedValueOnce([
        withPeriod(active, '2025-10-30', '2026-01-30'),
      ]);
      repository.findByStudent.mockResolvedValueOnce([
        withPeriod(active, '2026-02-01', '2026-03-01'),
      ]);

      await expect(service.hasActiveSubscription('s1')).resolves.toBe(false);
      await expect(service.hasActiveSubscription('s1')).resolves.toBe(false);
    });

    it('true quando, entre cancelada e ativa, uma delas vale hoje', async () => {
      repository.findByStudent.mockResolvedValue([
        withPeriod(SubscriptionStatus.Cancelled, '2025-01-01', '2025-04-01'),
        withPeriod(SubscriptionStatus.Active, '2026-01-15', '2026-02-15'),
      ]);

      await expect(service.hasActiveSubscription('s1')).resolves.toBe(true);
    });
  });

  describe('changeStatus', () => {
    it('lança 404 para matrícula inexistente', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.changeStatus('x', SubscriptionStatus.Suspended)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('não altera nada quando a situação já é a pedida', async () => {
      repository.findById.mockResolvedValue(subscriptionWith(SubscriptionStatus.Suspended));

      await service.changeStatus('sub1', SubscriptionStatus.Suspended);

      expect(repository.updateStatus).not.toHaveBeenCalled();
    });

    it('lança 409 ao tentar reabrir matrícula cancelada', async () => {
      repository.findById.mockResolvedValue(subscriptionWith(SubscriptionStatus.Cancelled));

      await expect(service.changeStatus('sub1', SubscriptionStatus.Active)).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(repository.updateStatus).not.toHaveBeenCalled();
    });

    it('lança 409 se a matrícula for cancelada por outra requisição no meio', async () => {
      repository.findById.mockResolvedValue(subscriptionWith(SubscriptionStatus.Active));
      repository.updateStatus.mockResolvedValue(false);

      await expect(
        service.changeStatus('sub1', SubscriptionStatus.Suspended),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('lança 409 ao reativar quando o aluno já tem outra matrícula aberta', async () => {
      repository.findById.mockResolvedValue(subscriptionWith(SubscriptionStatus.Suspended));
      repository.updateStatus.mockRejectedValue(uniqueViolation);

      await expect(service.changeStatus('sub1', SubscriptionStatus.Active)).rejects.toBeInstanceOf(
        ConflictException,
      );
    });

    it('suspende uma matrícula ativa', async () => {
      repository.findById.mockResolvedValue(subscriptionWith(SubscriptionStatus.Active));
      repository.updateStatus.mockResolvedValue(true);

      await service.changeStatus('sub1', SubscriptionStatus.Suspended);

      expect(repository.updateStatus).toHaveBeenCalledWith(
        'sub1',
        SubscriptionStatus.Suspended,
        now,
      );
    });
  });

  describe('changePlan', () => {
    const annual = {
      id: 'p2',
      status: PlanStatus.Active,
      monthlyPriceCents: 7990,
      durationMonths: 12,
    } as Plan;
    const current = (status: SubscriptionStatus): Subscription =>
      ({ id: 'sub1', studentId: 's1', planId: 'p1', unitId: 'u2', status }) as Subscription;
    const replaced = { id: 'sub2' } as Subscription;

    it('encerra a atual e cria a nova hoje, na mesma unidade e situação', async () => {
      repository.findById
        .mockResolvedValueOnce(current(SubscriptionStatus.Suspended))
        .mockResolvedValueOnce(replaced);
      plansService.findOne.mockResolvedValue(annual);
      repository.replacePlan.mockResolvedValue({ outcome: 'replaced', id: 'sub2' });

      await expect(service.changePlan(admin, 'sub1', 'p2')).resolves.toBe(replaced);
      const [change, data, invoices] = repository.replacePlan.mock.calls[0] ?? [];
      expect(change).toEqual({ id: 'sub1', changedAt: now, today: '2026-01-31' });
      expect(data).toMatchObject({
        studentId: 's1',
        planId: 'p2',
        unitId: 'u2',
        status: SubscriptionStatus.Suspended,
        startDate: '2026-01-31',
        monthlyPriceCents: 7990,
      });
      expect(invoices).toHaveLength(12);
      expect(plansService.findOne).toHaveBeenCalledWith(admin, 'p2');
    });

    it('recusa matrícula cancelada (409)', async () => {
      repository.findById.mockResolvedValue(current(SubscriptionStatus.Cancelled));

      await expect(service.changePlan(admin, 'sub1', 'p2')).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(repository.replacePlan).not.toHaveBeenCalled();
    });

    it('recusa o mesmo plano (409)', async () => {
      repository.findById.mockResolvedValue(current(SubscriptionStatus.Active));

      await expect(service.changePlan(admin, 'sub1', 'p1')).rejects.toBeInstanceOf(
        ConflictException,
      );
    });

    it('recusa plano que não está ativo (400)', async () => {
      repository.findById.mockResolvedValue(current(SubscriptionStatus.Active));
      plansService.findOne.mockResolvedValue({ id: 'p3', status: PlanStatus.Inactive } as Plan);

      await expect(service.changePlan(admin, 'sub1', 'p2')).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(repository.replacePlan).not.toHaveBeenCalled();
    });

    it('traduz unidade desativada (400) e cancelamento concorrente (409)', async () => {
      repository.findById.mockResolvedValue(current(SubscriptionStatus.Active));
      plansService.findOne.mockResolvedValue(annual);
      repository.replacePlan.mockResolvedValueOnce({ outcome: 'inactive-unit' });

      await expect(service.changePlan(admin, 'sub1', 'p2')).rejects.toBeInstanceOf(
        BadRequestException,
      );

      repository.replacePlan.mockResolvedValueOnce({ outcome: 'already-cancelled' });
      await expect(service.changePlan(admin, 'sub1', 'p2')).rejects.toBeInstanceOf(
        ConflictException,
      );
    });
  });

  describe('payInvoice', () => {
    it('lança 404 para mensalidade inexistente', async () => {
      repository.findInvoiceById.mockResolvedValue(null);

      await expect(service.payInvoice('x')).rejects.toBeInstanceOf(NotFoundException);
    });

    it.each([InvoiceStatus.Paid, InvoiceStatus.Cancelled])(
      'lança 409 para mensalidade %s',
      async (status) => {
        repository.findInvoiceById.mockResolvedValue(invoiceWith(status));

        await expect(service.payInvoice('inv1')).rejects.toBeInstanceOf(ConflictException);
        expect(repository.markInvoicePaid).not.toHaveBeenCalled();
      },
    );

    it('marca como paga com a data do relógio', async () => {
      repository.findInvoiceById.mockResolvedValue(invoiceWith(InvoiceStatus.Pending));
      repository.markInvoicePaid.mockResolvedValue(true);

      await service.payInvoice('inv1');

      expect(repository.markInvoicePaid).toHaveBeenCalledWith('inv1', now);
    });

    it('lança 409 se outra requisição pagou no meio', async () => {
      repository.findInvoiceById.mockResolvedValue(invoiceWith(InvoiceStatus.Pending));
      repository.markInvoicePaid.mockResolvedValue(false);

      await expect(service.payInvoice('inv1')).rejects.toBeInstanceOf(ConflictException);
    });
  });
});

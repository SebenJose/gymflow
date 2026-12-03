import { buildBillingSchedule } from '../../modules/subscriptions/billing-schedule.js';
import { Invoice } from '../../modules/subscriptions/entities/invoice.entity.js';
import { Subscription } from '../../modules/subscriptions/entities/subscription.entity.js';
import { InvoiceStatus } from '../../modules/subscriptions/subscription-status.js';
import { pick, type SeedContext } from './seed-context.js';
import { SEED_SUBSCRIPTIONS } from './seed-data.js';
import { addDays, atBusinessTime } from './seed-dates.js';

const PAYMENT_TIME = '10:00';

export async function seedSubscriptions({
  manager,
  today,
  users,
  plans,
  units,
}: SeedContext): Promise<void> {
  for (const seed of SEED_SUBSCRIPTIONS) {
    const plan = pick(plans, seed.plan);
    const schedule = buildBillingSchedule(
      addDays(today, -seed.startedDaysAgo),
      plan.durationMonths,
    );
    const subscription = await manager.save(
      manager.create(Subscription, {
        studentId: pick(users, seed.student).id,
        planId: plan.id,
        unitId: pick(units, seed.unit).id,
        status: seed.status,
        startDate: schedule.startDate,
        endDate: schedule.endDate,
        monthlyPriceCents: plan.monthlyPriceCents,
      }),
    );
    await manager.save(
      schedule.dueDates.map((dueDate, index) => {
        const paid = index < seed.paidInvoices;
        return manager.create(Invoice, {
          subscriptionId: subscription.id,
          dueDate,
          amountCents: plan.monthlyPriceCents,
          status: paid ? InvoiceStatus.Paid : InvoiceStatus.Pending,
          paidAt: paid ? atBusinessTime(dueDate, PAYMENT_TIME) : null,
        });
      }),
    );
  }
}

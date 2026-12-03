import type { EntityManager } from 'typeorm';
import { Unit } from '../units/entities/unit.entity.js';
import { Invoice, type NewInvoice } from './entities/invoice.entity.js';
import { type NewSubscription, Subscription } from './entities/subscription.entity.js';

/** Trava a unidade para leitura até o fim da transação; `false` se ela estiver inativa. */
export async function lockActiveUnit(manager: EntityManager, unitId: string): Promise<boolean> {
  const unit = await manager.findOne(Unit, {
    where: { id: unitId, isActive: true },
    lock: { mode: 'pessimistic_read' },
  });
  return unit !== null;
}

export async function insertWithInvoices(
  manager: EntityManager,
  data: NewSubscription,
  invoices: NewInvoice[],
): Promise<string> {
  const subscription = await manager.save(manager.create(Subscription, data));
  await manager.save(
    invoices.map((invoice) =>
      manager.create(Invoice, { ...invoice, subscriptionId: subscription.id }),
    ),
  );
  return subscription.id;
}

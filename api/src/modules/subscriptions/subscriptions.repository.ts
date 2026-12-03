import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, type FindOptionsWhere, ILike, Like, Not } from 'typeorm';
import { Unit } from '../units/entities/unit.entity.js';
import { Invoice, type NewInvoice } from './entities/invoice.entity.js';
import { type NewSubscription, Subscription } from './entities/subscription.entity.js';
import { InvoiceStatus, SubscriptionStatus } from './subscription-status.js';

export type SubscriptionFilter = {
  status?: SubscriptionStatus | undefined;
  studentId?: string | undefined;
  planId?: string | undefined;
  unitId?: string | undefined;
  /** Parte do nome ou do e-mail do aluno, ou o começo do CPF (com ou sem máscara). */
  search?: string | undefined;
};

const WITH_DETAILS = { plan: true, student: true, unit: true, invoices: true } as const;
const ORDER_DETAILS = { createdAt: 'DESC', invoices: { dueDate: 'ASC' } } as const;
/** Busca só com dígitos, pontos e hífen também é procurada no CPF. */
const CPF_SEARCH = /^[\d.-]+$/;

@Injectable()
export class SubscriptionsRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  findById(id: string): Promise<Subscription | null> {
    return this.dataSource.getRepository(Subscription).findOne({
      where: { id },
      relations: WITH_DETAILS,
      order: ORDER_DETAILS,
    });
  }

  /** Matrículas do aluno, sem relações: usado só para checar situação e vigência. */
  findByStudent(studentId: string): Promise<Subscription[]> {
    return this.dataSource.getRepository(Subscription).findBy({ studentId });
  }

  findAll({ search, ...filter }: SubscriptionFilter): Promise<Subscription[]> {
    const where = definedFilter(filter);
    return this.dataSource.getRepository(Subscription).find({
      // Uma lista no `where` vira OR: cada alternativa da busca leva os demais filtros junto.
      where: search === undefined ? where : searchAlternatives(search, where),
      relations: WITH_DETAILS,
      order: ORDER_DETAILS,
    });
  }

  /**
   * Cria a matrícula e as mensalidades na mesma transação: ou tudo, ou nada. A unidade fica
   * travada para leitura até o fim, então não é desativada no meio; retorna `null` se ela já
   * estiver inativa.
   */
  async createWithInvoices(data: NewSubscription, invoices: NewInvoice[]): Promise<string | null> {
    return this.dataSource.transaction(async (manager) => {
      const unit = await manager.findOne(Unit, {
        where: { id: data.unitId, isActive: true },
        lock: { mode: 'pessimistic_read' },
      });
      if (unit === null) {
        return null;
      }
      const subscription = await manager.save(manager.create(Subscription, data));
      await manager.save(
        invoices.map((invoice) =>
          manager.create(Invoice, { ...invoice, subscriptionId: subscription.id }),
        ),
      );
      return subscription.id;
    });
  }

  /**
   * Muda a situação só se a matrícula não estiver cancelada (checado no próprio UPDATE,
   * sem corrida). Ao cancelar, as mensalidades pendentes são canceladas juntas.
   * Retorna se a matrícula foi alterada.
   */
  async updateStatus(id: string, status: SubscriptionStatus): Promise<boolean> {
    return this.dataSource.transaction(async (manager) => {
      const result = await manager.update(
        Subscription,
        { id, status: Not(SubscriptionStatus.Cancelled) },
        { status },
      );
      if ((result.affected ?? 0) === 0) {
        return false;
      }
      if (status === SubscriptionStatus.Cancelled) {
        await manager.update(
          Invoice,
          { subscriptionId: id, status: InvoiceStatus.Pending },
          { status: InvoiceStatus.Cancelled },
        );
      }
      return true;
    });
  }

  findInvoiceById(id: string): Promise<Invoice | null> {
    return this.dataSource.getRepository(Invoice).findOneBy({ id });
  }

  /** Marca como paga só se ainda estiver pendente. Retorna se a mensalidade foi alterada. */
  async markInvoicePaid(id: string, paidAt: Date): Promise<boolean> {
    const result = await this.dataSource
      .getRepository(Invoice)
      .update({ id, status: InvoiceStatus.Pending }, { status: InvoiceStatus.Paid, paidAt });
    return (result.affected ?? 0) > 0;
  }
}

/** Filtro ausente fica fora do `where`, em vez de virar comparação com undefined. */
function definedFilter({
  status,
  studentId,
  planId,
  unitId,
}: Omit<SubscriptionFilter, 'search'>): FindOptionsWhere<Subscription> {
  return {
    ...(status === undefined ? {} : { status }),
    ...(studentId === undefined ? {} : { studentId }),
    ...(planId === undefined ? {} : { planId }),
    ...(unitId === undefined ? {} : { unitId }),
  };
}

function searchAlternatives(
  search: string,
  where: FindOptionsWhere<Subscription>,
): FindOptionsWhere<Subscription>[] {
  const contains = `%${escapeLike(search)}%`;
  const alternatives: FindOptionsWhere<Subscription>[] = [
    { ...where, student: { name: ILike(contains) } },
    { ...where, student: { email: ILike(contains) } },
  ];
  const cpfDigits = search.replace(/\D/g, '');
  if (CPF_SEARCH.test(search) && cpfDigits !== '') {
    alternatives.push({ ...where, student: { cpf: Like(`${cpfDigits}%`) } });
  }
  return alternatives;
}

/** `%`, `_` e `\` digitados pelo usuário valem como texto, não como curinga do LIKE. */
function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, (character) => `\\${character}`);
}

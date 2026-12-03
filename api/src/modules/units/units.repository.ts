import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Not, Repository } from 'typeorm';
import { Unit } from './entities/unit.entity.js';

export type NewUnit = { name: string; address?: string | undefined };
/** Campo ausente ou `undefined` mantém o valor atual; `address: null` remove o endereço. */
export type UnitChanges = {
  name?: string | undefined;
  address?: string | null | undefined;
  isActive?: boolean | undefined;
};

@Injectable()
export class UnitsRepository {
  constructor(@InjectRepository(Unit) private readonly repository: Repository<Unit>) {}

  /** A padrão vem primeiro; as demais em ordem alfabética. */
  findAll(onlyActive: boolean): Promise<Unit[]> {
    return this.repository.find({
      where: onlyActive ? { isActive: true } : {},
      order: { isDefault: 'DESC', name: 'ASC' },
    });
  }

  findById(id: string): Promise<Unit | null> {
    return this.repository.findOneBy({ id });
  }

  findDefault(): Promise<Unit | null> {
    return this.repository.findOneBy({ isDefault: true });
  }

  findByIds(ids: readonly string[]): Promise<Unit[]> {
    return ids.length === 0 ? Promise.resolve([]) : this.repository.findBy({ id: In([...ids]) });
  }

  create({ name, address }: NewUnit): Promise<Unit> {
    return this.repository.save(this.repository.create({ name, address: address ?? null }));
  }

  /**
   * Aplica as mudanças e, com `makeDefault`, tira a marca da padrão anterior na mesma transação.
   * Retorna `null` se a unidade não existir.
   */
  update(id: string, changes: UnitChanges, makeDefault: boolean): Promise<Unit | null> {
    return this.repository.manager.transaction(async (manager) => {
      const units = manager.getRepository(Unit);
      if (makeDefault) {
        // Serializa as trocas de padrão: sem o lock, duas trocas simultâneas desmarcariam cada
        // uma a padrão que enxergam e a segunda esbarraria no índice único `uq_units_default`.
        await manager.query('LOCK TABLE "units" IN SHARE ROW EXCLUSIVE MODE');
      }
      const unit = await units.findOneBy({ id });
      if (unit === null) {
        return null;
      }
      if (makeDefault) {
        // O índice único é checado linha a linha: a padrão anterior sai antes de a nova entrar.
        await units.update({ isDefault: true, id: Not(id) }, { isDefault: false });
      }
      return units.save(units.merge(unit, definedChanges(changes, makeDefault)));
    });
  }

  /** Retorna se a unidade foi removida; a padrão nunca é removida. */
  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete({ id, isDefault: false });
    return (result.affected ?? 0) > 0;
  }
}

/** Só os campos informados mudam; os ausentes mantêm o valor atual. */
function definedChanges(
  { name, address, isActive }: UnitChanges,
  makeDefault: boolean,
): Partial<Unit> {
  return {
    ...(name === undefined ? {} : { name }),
    ...(address === undefined ? {} : { address }),
    ...(isActive === undefined ? {} : { isActive }),
    ...(makeDefault ? { isDefault: true } : {}),
  };
}

import type { Unit } from '../entities/unit.entity.js';

export class UnitResponseDto {
  readonly id: string;
  readonly name: string;
  readonly address: string | null;
  readonly isActive: boolean;
  readonly isDefault: boolean;

  constructor(unit: Unit) {
    this.id = unit.id;
    this.name = unit.name;
    this.address = unit.address;
    this.isActive = unit.isActive;
    this.isDefault = unit.isDefault;
  }
}

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import {
  type NewPhysicalAssessment,
  PhysicalAssessment,
} from './entities/physical-assessment.entity.js';

const WITH_ASSESSOR = { assessor: true } as const;

@Injectable()
export class AssessmentsRepository {
  constructor(
    @InjectRepository(PhysicalAssessment)
    private readonly repository: Repository<PhysicalAssessment>,
  ) {}

  async create(data: NewPhysicalAssessment): Promise<PhysicalAssessment> {
    const saved = await this.repository.save(this.repository.create(data));
    return this.repository.findOneOrFail({ where: { id: saved.id }, relations: WITH_ASSESSOR });
  }

  /** Mais recentes primeiro. */
  findByStudent(studentId: string): Promise<PhysicalAssessment[]> {
    return this.repository.find({
      where: { studentId },
      relations: WITH_ASSESSOR,
      order: { assessedOn: 'DESC', createdAt: 'DESC' },
    });
  }

  /** Retorna se alguma avaliação foi removida. */
  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete({ id });
    return (result.affected ?? 0) > 0;
  }
}

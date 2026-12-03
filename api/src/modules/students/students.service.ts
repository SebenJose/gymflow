import { Injectable, NotFoundException } from '@nestjs/common';
import { Clock } from '../../common/clock/clock.js';
import type { StudentOverview } from './student-overview.js';
import { StudentsRepository } from './students.repository.js';

/** Janela de "Treinos (30d)" e "Frequência (30d)": hoje e os 29 dias anteriores. */
export const RECENT_TRAINING_WINDOW_DAYS = 30;

@Injectable()
export class StudentsService {
  constructor(
    private readonly studentsRepository: StudentsRepository,
    private readonly clock: Clock,
  ) {}

  findAll(): Promise<StudentOverview[]> {
    return this.studentsRepository.findOverviews(this.window());
  }

  /** 404 também para quem existe mas não é aluno: a rota é de alunos. */
  async findOne(id: string): Promise<StudentOverview> {
    const [overview] = await this.studentsRepository.findOverviews(this.window(), id);
    if (overview === undefined) {
      throw new NotFoundException('Aluno não encontrado');
    }
    return overview;
  }

  private window(): { today: string; days: number } {
    return { today: this.clock.today(), days: RECENT_TRAINING_WINDOW_DAYS };
  }
}

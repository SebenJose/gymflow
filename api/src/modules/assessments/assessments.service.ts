import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Clock } from '../../common/clock/clock.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { UsersService } from '../users/users.service.js';
import { AssessmentsRepository } from './assessments.repository.js';
import type { CreateAssessmentDto } from './dto/create-assessment.dto.js';
import type { PhysicalAssessment } from './entities/physical-assessment.entity.js';

const NOT_A_STUDENT = 'Avaliações físicas só podem ser registradas para alunos';
const FUTURE_ASSESSMENT = 'A data da avaliação não pode estar no futuro';
const NEXT_BEFORE_ASSESSMENT = 'A próxima reavaliação deve ser depois da data da avaliação';
const ASSESSMENT_NOT_FOUND = 'Avaliação não encontrada';

@Injectable()
export class AssessmentsService {
  constructor(
    private readonly assessmentsRepository: AssessmentsRepository,
    private readonly usersService: UsersService,
    private readonly clock: Clock,
  ) {}

  /** Registra a avaliação de um aluno; quem registra fica como avaliador. */
  async create(assessor: AuthUser, dto: CreateAssessmentDto): Promise<PhysicalAssessment> {
    // As datas têm formato fixo `YYYY-MM-DD`, então a comparação de texto vale.
    if (dto.assessedOn > this.clock.today()) {
      throw new BadRequestException(FUTURE_ASSESSMENT);
    }
    if (dto.nextAssessmentOn !== undefined && dto.nextAssessmentOn <= dto.assessedOn) {
      throw new BadRequestException(NEXT_BEFORE_ASSESSMENT);
    }
    // Aluno inexistente responde 404 aqui.
    const student = await this.usersService.findById(dto.studentId);
    if (student.role !== UserRole.Student) {
      throw new BadRequestException(NOT_A_STUDENT);
    }
    return this.assessmentsRepository.create({
      studentId: student.id,
      assessorId: assessor.id,
      assessedOn: dto.assessedOn,
      weightKg: dto.weightKg,
      bodyFatPercent: dto.bodyFatPercent ?? null,
      notes: dto.notes ?? null,
      nextAssessmentOn: dto.nextAssessmentOn ?? null,
    });
  }

  findByStudent(studentId: string): Promise<PhysicalAssessment[]> {
    return this.assessmentsRepository.findByStudent(studentId);
  }

  /** Para corrigir um registro errado. */
  async remove(id: string): Promise<void> {
    if (!(await this.assessmentsRepository.delete(id))) {
      throw new NotFoundException(ASSESSMENT_NOT_FOUND);
    }
  }
}

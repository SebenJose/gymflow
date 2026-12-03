import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { Clock } from '../../common/clock/clock.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import type { User } from '../users/entities/user.entity.js';
import type { UsersService } from '../users/users.service.js';
import type { AssessmentsRepository } from './assessments.repository.js';
import { AssessmentsService } from './assessments.service.js';
import type { PhysicalAssessment } from './entities/physical-assessment.entity.js';

describe('AssessmentsService', () => {
  const instructor: AuthUser = { id: 'i1', role: UserRole.Instructor };
  // Só os campos que o service lê do usuário.
  const student = { id: 's1', role: UserRole.Student } as User;
  const dto = { studentId: 's1', assessedOn: '2026-03-10', weightKg: 72.5 };

  const repository = {
    create: vi.fn<AssessmentsRepository['create']>(),
    findByStudent: vi.fn<AssessmentsRepository['findByStudent']>(),
    delete: vi.fn<AssessmentsRepository['delete']>(),
  };
  const usersService = { findById: vi.fn<UsersService['findById']>() };
  const clock: Clock = { now: () => new Date('2026-03-10T12:00:00Z'), today: () => '2026-03-10' };
  // Os mocks cobrem só os métodos que o service chama.
  const service = new AssessmentsService(
    repository as unknown as AssessmentsRepository,
    usersService as unknown as UsersService,
    clock,
  );

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('create', () => {
    it('grava a avaliação com quem avaliou e os opcionais nulos', async () => {
      usersService.findById.mockResolvedValue(student);
      repository.create.mockResolvedValue({ id: 'a1' } as PhysicalAssessment);

      await service.create(instructor, dto);

      expect(repository.create).toHaveBeenCalledWith({
        studentId: 's1',
        assessorId: 'i1',
        assessedOn: '2026-03-10',
        weightKg: 72.5,
        bodyFatPercent: null,
        notes: null,
        nextAssessmentOn: null,
      });
    });

    it('recusa avaliação no futuro', async () => {
      await expect(
        service.create(instructor, { ...dto, assessedOn: '2026-03-11' }),
      ).rejects.toThrow('A data da avaliação não pode estar no futuro');
      expect(repository.create).not.toHaveBeenCalled();
    });

    it('recusa próxima reavaliação no mesmo dia ou antes', async () => {
      await expect(
        service.create(instructor, { ...dto, nextAssessmentOn: '2026-03-10' }),
      ).rejects.toThrow('A próxima reavaliação deve ser depois da data da avaliação');
    });

    it('recusa quem não é aluno', async () => {
      usersService.findById.mockResolvedValue({ ...student, role: UserRole.Instructor });

      await expect(service.create(instructor, dto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('remove', () => {
    it('lança 404 quando nada foi removido', async () => {
      repository.delete.mockResolvedValue(false);

      await expect(service.remove('a1')).rejects.toThrow(NotFoundException);
    });
  });
});

import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import type { Clock } from '../../common/clock/clock.js';
import { UserRole } from '../../common/types/user-role.js';
import type { PasswordHasher } from '../auth/password-hasher.js';
import { type User, USER_CPF_UNIQUE_INDEX } from './entities/user.entity.js';
import type { UsersRepository } from './users.repository.js';
import { type NewAccount, UsersService } from './users.service.js';

describe('UsersService', () => {
  const account: NewAccount = {
    name: '  Ana ',
    email: ' Ana@GymFlow.dev ',
    password: 'senha-forte',
    role: UserRole.Instructor,
  };
  const admin = { id: 'a1', role: UserRole.Admin };
  const instructor = { id: 'i1', role: UserRole.Instructor };
  const repository = {
    create: vi.fn<UsersRepository['create']>(),
    findById: vi.fn<UsersRepository['findById']>(),
    findAll: vi.fn<UsersRepository['findAll']>(),
    update: vi.fn<UsersRepository['update']>(),
    findByIdWithPassword: vi.fn<UsersRepository['findByIdWithPassword']>(),
    updateProfile: vi.fn<UsersRepository['updateProfile']>(),
    updateWorkoutGoal: vi.fn<UsersRepository['updateWorkoutGoal']>(),
  };
  const passwordHasher = {
    hash: vi.fn<PasswordHasher['hash']>(),
    compare: vi.fn<PasswordHasher['compare']>(),
  };
  const clock: Clock = { now: () => new Date('2026-12-02T12:00:00Z'), today: () => '2026-12-02' };
  // Só os métodos exercitados pelos testes são mockados.
  const service = new UsersService(repository as unknown as UsersRepository, passwordHasher, clock);

  function uniqueViolation(constraint: string): QueryFailedError {
    const driverError = Object.assign(new Error('duplicate key'), { code: '23505', constraint });
    return new QueryFailedError('INSERT', [], driverError);
  }

  function storedUser(overrides: Partial<User> = {}): User {
    // Entidade parcial: os testes só leem os campos abaixo.
    return {
      id: 'u1',
      name: 'Ana',
      email: 'ana@gymflow.dev',
      role: UserRole.Student,
      isActive: true,
      ...overrides,
    } as User;
  }

  beforeEach(() => {
    vi.resetAllMocks();
    passwordHasher.hash.mockResolvedValue('hashed-password');
  });

  describe('create', () => {
    it('cria com o papel pedido, nome aparado, e-mail normalizado e senha em hash', async () => {
      const user = storedUser({ role: UserRole.Instructor });
      repository.create.mockResolvedValue(user);

      await expect(service.create(account)).resolves.toBe(user);

      expect(passwordHasher.hash).toHaveBeenCalledWith('senha-forte');
      expect(repository.create).toHaveBeenCalledWith({
        name: 'Ana',
        email: 'ana@gymflow.dev',
        passwordHash: 'hashed-password',
        role: UserRole.Instructor,
      });
    });

    it('converte violação de e-mail único em 409', async () => {
      repository.create.mockRejectedValue(uniqueViolation('UQ_users_email'));

      await expect(service.create(account)).rejects.toThrow(
        new ConflictException('E-mail já cadastrado'),
      );
    });

    it('repassa os dados pessoais ao repositório', async () => {
      repository.create.mockResolvedValue(storedUser());
      const personalData = { phone: '11987654321', birthDate: '1990-05-20', cpf: '52998224725' };

      await service.create({ ...account, ...personalData });

      expect(repository.create).toHaveBeenCalledWith(expect.objectContaining(personalData));
    });

    it('converte violação do CPF único em 409 "CPF já cadastrado"', async () => {
      repository.create.mockRejectedValue(uniqueViolation(USER_CPF_UNIQUE_INDEX));

      await expect(service.create({ ...account, cpf: '52998224725' })).rejects.toThrow(
        new ConflictException('CPF já cadastrado'),
      );
    });

    it('lança 400 com nascimento fora da faixa de idade, sem gravar', async () => {
      await expect(service.create({ ...account, birthDate: '2020-01-01' })).rejects.toThrow(
        new BadRequestException('Informe uma data de nascimento válida'),
      );
      expect(repository.create).not.toHaveBeenCalled();
    });

    it('repassa outros erros de banco sem alterá-los', async () => {
      const failure = new Error('connection lost');
      repository.create.mockRejectedValue(failure);

      await expect(service.create(account)).rejects.toBe(failure);
    });
  });

  describe('findById', () => {
    it('lança 404 quando o usuário não existe', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.findById('id-inexistente')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('retorna o usuário encontrado', async () => {
      const user = storedUser();
      repository.findById.mockResolvedValue(user);

      await expect(service.findById('u1')).resolves.toBe(user);
    });
  });

  describe('findActiveById', () => {
    it('retorna o usuário ativo', async () => {
      const user = storedUser();
      repository.findById.mockResolvedValue(user);

      await expect(service.findActiveById('u1')).resolves.toBe(user);
    });

    it('retorna null para usuário desativado', async () => {
      repository.findById.mockResolvedValue(storedUser({ isActive: false }));

      await expect(service.findActiveById('u1')).resolves.toBeNull();
    });

    it('retorna null para usuário inexistente', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.findActiveById('u1')).resolves.toBeNull();
    });
  });

  describe('findAll', () => {
    beforeEach(() => {
      repository.findAll.mockResolvedValue([]);
    });

    it('admin lista com os filtros pedidos', async () => {
      await service.findAll(admin, { role: UserRole.Instructor, isActive: false });

      expect(repository.findAll).toHaveBeenCalledWith({
        role: UserRole.Instructor,
        isActive: false,
      });
    });

    it('admin sem filtro lista todos os papéis', async () => {
      await service.findAll(admin);

      expect(repository.findAll).toHaveBeenCalledWith({});
    });

    it('instrutor só recebe alunos, mantendo o filtro de situação', async () => {
      await service.findAll(instructor, { isActive: true });

      expect(repository.findAll).toHaveBeenCalledWith({ role: UserRole.Student, isActive: true });
    });

    it('lança 403 quando o instrutor pede outro papel', () => {
      expect(() => service.findAll(instructor, { role: UserRole.Admin })).toThrow(
        ForbiddenException,
      );
    });
  });

  describe('update', () => {
    it('altera o papel de outro usuário', async () => {
      const user = storedUser();
      const updated = storedUser({ role: UserRole.Instructor });
      repository.findById.mockResolvedValue(user);
      repository.update.mockResolvedValue(updated);

      await expect(service.update(admin, 'u1', { role: UserRole.Instructor })).resolves.toBe(
        updated,
      );
      expect(repository.update).toHaveBeenCalledWith(user, { role: UserRole.Instructor });
    });

    it('desativa outro usuário', async () => {
      const user = storedUser();
      repository.findById.mockResolvedValue(user);
      repository.update.mockResolvedValue(storedUser({ isActive: false }));

      await service.update(admin, 'u1', { isActive: false });

      expect(repository.update).toHaveBeenCalledWith(user, { isActive: false });
    });

    it('lança 404 quando o usuário não existe', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.update(admin, 'u1', { isActive: false })).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(repository.update).not.toHaveBeenCalled();
    });

    it.each([
      { isActive: false },
      { role: UserRole.Instructor },
      { role: UserRole.Admin, isActive: false },
    ])('lança 403 quando o admin tenta se desativar ou se rebaixar (%o)', async (changes) => {
      await expect(service.update(admin, admin.id, changes)).rejects.toBeInstanceOf(
        ForbiddenException,
      );
      expect(repository.update).not.toHaveBeenCalled();
    });

    it('altera os dados pessoais de outro usuário', async () => {
      const user = storedUser();
      repository.findById.mockResolvedValue(user);
      repository.update.mockResolvedValue(user);
      const changes = { phone: null, birthDate: '1990-05-20', cpf: '52998224725' };

      await service.update(admin, 'u1', changes);

      expect(repository.update).toHaveBeenCalledWith(user, changes);
    });

    it('lança 400 com nascimento no futuro, sem gravar', async () => {
      await expect(service.update(admin, 'u1', { birthDate: '2026-12-03' })).rejects.toThrow(
        new BadRequestException('Informe uma data de nascimento válida'),
      );
      expect(repository.update).not.toHaveBeenCalled();
    });

    it('converte violação do CPF único em 409', async () => {
      repository.findById.mockResolvedValue(storedUser());
      repository.update.mockRejectedValue(uniqueViolation(USER_CPF_UNIQUE_INDEX));

      await expect(service.update(admin, 'u1', { cpf: '52998224725' })).rejects.toThrow(
        new ConflictException('CPF já cadastrado'),
      );
    });

    it('permite ao admin alterações em si mesmo que não o tiram do acesso', async () => {
      const self = storedUser({ id: admin.id, role: UserRole.Admin });
      repository.findById.mockResolvedValue(self);
      repository.update.mockResolvedValue(self);

      await service.update(admin, admin.id, { role: UserRole.Admin, isActive: true });

      expect(repository.update).toHaveBeenCalledWith(self, {
        role: UserRole.Admin,
        isActive: true,
      });
    });
  });

  describe('updateProfile', () => {
    const withPassword = storedUser({ passwordHash: 'stored-hash' });

    beforeEach(() => {
      repository.findByIdWithPassword.mockResolvedValue(withPassword);
      repository.updateProfile.mockImplementation((user) => Promise.resolve(user));
    });

    it('altera só o nome, aparado, sem tocar na senha', async () => {
      await service.updateProfile('u1', { name: '  Ana Maria ' });

      expect(repository.updateProfile).toHaveBeenCalledWith(withPassword, {
        name: 'Ana Maria',
        passwordHash: undefined,
      });
      expect(passwordHasher.compare).not.toHaveBeenCalled();
      expect(passwordHasher.hash).not.toHaveBeenCalled();
    });

    it('troca a senha quando a senha atual confere', async () => {
      passwordHasher.compare.mockResolvedValue(true);

      await service.updateProfile('u1', { currentPassword: 'antiga-1', newPassword: 'nova-senha' });

      expect(passwordHasher.compare).toHaveBeenCalledWith('antiga-1', 'stored-hash');
      expect(passwordHasher.hash).toHaveBeenCalledWith('nova-senha');
      expect(repository.updateProfile).toHaveBeenCalledWith(withPassword, {
        name: undefined,
        passwordHash: 'hashed-password',
      });
    });

    it('altera só os dados pessoais, sem tocar no nome nem na senha', async () => {
      await service.updateProfile('u1', { phone: '1133334444', cpf: '52998224725' });

      expect(repository.updateProfile).toHaveBeenCalledWith(withPassword, {
        name: undefined,
        passwordHash: undefined,
        phone: '1133334444',
        cpf: '52998224725',
      });
    });

    it('aceita null para apagar o telefone', async () => {
      await service.updateProfile('u1', { phone: null });

      expect(repository.updateProfile).toHaveBeenCalledWith(
        withPassword,
        expect.objectContaining({ phone: null }),
      );
    });

    it('lança 400 com nascimento de quem teria menos de 10 anos', async () => {
      await expect(service.updateProfile('u1', { birthDate: '2016-12-03' })).rejects.toThrow(
        new BadRequestException('Informe uma data de nascimento válida'),
      );
      expect(repository.updateProfile).not.toHaveBeenCalled();
    });

    it('converte violação do CPF único em 409', async () => {
      repository.updateProfile.mockRejectedValue(uniqueViolation(USER_CPF_UNIQUE_INDEX));

      await expect(service.updateProfile('u1', { cpf: '52998224725' })).rejects.toThrow(
        new ConflictException('CPF já cadastrado'),
      );
    });

    it('lança 400 (não 401) quando a senha atual está incorreta', async () => {
      passwordHasher.compare.mockResolvedValue(false);

      await expect(
        service.updateProfile('u1', { currentPassword: 'errada', newPassword: 'nova-senha' }),
      ).rejects.toThrow(new BadRequestException('Senha atual incorreta'));
      expect(repository.updateProfile).not.toHaveBeenCalled();
    });

    it.each([
      [{ newPassword: 'nova-senha' }, 'Informe a senha atual para definir uma nova senha'],
      [{ currentPassword: 'antiga-1' }, 'Informe a nova senha'],
      [{}, 'Informe ao menos um campo para atualizar'],
    ])('lança 400 com %o', async (update, message) => {
      await expect(service.updateProfile('u1', update)).rejects.toThrow(
        new BadRequestException(message),
      );
      expect(repository.findByIdWithPassword).not.toHaveBeenCalled();
    });

    it('lança 404 quando o usuário não existe', async () => {
      repository.findByIdWithPassword.mockResolvedValue(null);

      await expect(service.updateProfile('u1', { name: 'Ana' })).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('updateWorkoutGoal', () => {
    it('define a meta do aluno', async () => {
      const student = storedUser();
      const updated = storedUser({ monthlyWorkoutGoal: 12 });
      repository.findById.mockResolvedValue(student);
      repository.updateWorkoutGoal.mockResolvedValue(updated);

      await expect(service.updateWorkoutGoal('u1', 12)).resolves.toBe(updated);
      expect(repository.updateWorkoutGoal).toHaveBeenCalledWith(student, 12);
    });

    it('remove a meta com null', async () => {
      const student = storedUser({ monthlyWorkoutGoal: 12 });
      repository.findById.mockResolvedValue(student);
      repository.updateWorkoutGoal.mockResolvedValue(student);

      await service.updateWorkoutGoal('u1', null);

      expect(repository.updateWorkoutGoal).toHaveBeenCalledWith(student, null);
    });

    it('lança 400 quando o alvo não é aluno', async () => {
      repository.findById.mockResolvedValue(storedUser({ role: UserRole.Instructor }));

      await expect(service.updateWorkoutGoal('u1', 12)).rejects.toThrow(
        new BadRequestException('A meta só pode ser definida para alunos'),
      );
      expect(repository.updateWorkoutGoal).not.toHaveBeenCalled();
    });

    it('lança 404 quando o usuário não existe', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.updateWorkoutGoal('u1', 12)).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});

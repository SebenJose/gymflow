import type { AuthUser } from '../../../common/types/auth-user.type.js';
import { UserRole } from '../../../common/types/user-role.js';
import type { User } from '../entities/user.entity.js';

/**
 * Saída HTTP do usuário para a equipe (instrutor): nunca inclui o hash da senha, o CPF nem o
 * telefone. O nascimento vai junto para a idade, e a meta para o acompanhamento.
 */
export class UserResponseDto {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role: UserRole;
  readonly isActive: boolean;
  readonly birthDate: string | null;
  readonly monthlyWorkoutGoal: number | null;
  readonly createdAt: Date;
  /** Caminho da foto na API, versionado pela data da troca; `null` sem foto. */
  readonly avatarUrl: string | null;

  constructor(user: User) {
    this.id = user.id;
    this.name = user.name;
    this.email = user.email;
    this.role = user.role;
    this.isActive = user.isActive;
    this.birthDate = user.birthDate;
    this.monthlyWorkoutGoal = user.monthlyWorkoutGoal;
    this.createdAt = user.createdAt;
    this.avatarUrl = avatarUrlOf(user);
  }
}

function avatarUrlOf({ id, avatarUpdatedAt }: User): string | null {
  return avatarUpdatedAt === null ? null : `/users/${id}/avatar?v=${avatarUpdatedAt.getTime()}`;
}

/** Saída para o próprio usuário e para o admin: acrescenta CPF e telefone. */
export class PrivateUserResponseDto extends UserResponseDto {
  readonly phone: string | null;
  readonly cpf: string | null;

  constructor(user: User) {
    super(user);
    this.phone = user.phone;
    this.cpf = user.cpf;
  }
}

/** Escolhe a saída conforme quem vê: dados privados só para o próprio usuário e o admin. */
export function userResponseFor(viewer: AuthUser, user: User): UserResponseDto {
  return viewer.role === UserRole.Admin || viewer.id === user.id
    ? new PrivateUserResponseDto(user)
    : new UserResponseDto(user);
}

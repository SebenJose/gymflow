import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserRole } from '../../../common/types/user-role.js';
import {
  MONTHLY_WORKOUT_GOAL_MAX,
  MONTHLY_WORKOUT_GOAL_MIN,
  USER_CPF_LENGTH,
  USER_PHONE_MAX_LENGTH,
} from '../dto/user-constraints.js';

/** Índice único do CPF; o service o reconhece para responder 409 "CPF já cadastrado". */
export const USER_CPF_UNIQUE_INDEX = 'uq_users_cpf';

@Entity('users')
// Parcial: vários usuários podem estar sem CPF.
@Index(USER_CPF_UNIQUE_INDEX, ['cpf'], { unique: true, where: '"cpf" IS NOT NULL' })
@Check(
  'chk_users_monthly_goal',
  `"monthly_workout_goal" BETWEEN ${MONTHLY_WORKOUT_GOAL_MIN} AND ${MONTHLY_WORKOUT_GOAL_MAX}`,
)
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 120 })
  name: string;

  @Column({ length: 254, unique: true })
  email: string;

  @Column({ name: 'password_hash', select: false })
  passwordHash: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.Student })
  role: UserRole;

  /** Conta desativada pelo admin: não loga e tokens já emitidos deixam de valer. */
  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  /** Tokens emitidos antes deste instante deixam de valer (gravado ao redefinir a senha). */
  @Column({ name: 'sessions_valid_after', type: 'timestamptz', nullable: true })
  sessionsValidAfter: Date | null;

  /** Só dígitos: DDD + número. */
  @Column({ type: 'varchar', length: USER_PHONE_MAX_LENGTH, nullable: true })
  phone: string | null;

  /** `YYYY-MM-DD`. */
  @Column({ name: 'birth_date', type: 'date', nullable: true })
  birthDate: string | null;

  /** Só dígitos. Visível apenas para o próprio usuário e o admin; nunca vai para log. */
  @Column({ type: 'char', length: USER_CPF_LENGTH, nullable: true })
  cpf: string | null;

  /** Treinos por mês definidos pela equipe para o aluno; `null` = sem meta. */
  @Column({ name: 'monthly_workout_goal', type: 'smallint', nullable: true })
  monthlyWorkoutGoal: number | null;

  /** Quando a foto de perfil foi trocada; `null` = sem foto. Versiona a URL da imagem. */
  @Column({ name: 'avatar_updated_at', type: 'timestamptz', nullable: true })
  avatarUpdatedAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}

/** Dados pessoais; campo ausente ou `undefined` mantém o valor atual (`null` apaga). */
export type PersonalDataChanges = {
  phone?: string | null | undefined;
  birthDate?: string | null | undefined;
  cpf?: string | undefined;
};
export type NewUser = Pick<User, 'name' | 'email' | 'passwordHash' | 'role'> & PersonalDataChanges;
export type UserChanges = Partial<Pick<User, 'role' | 'isActive'>> & PersonalDataChanges;
/** Campo ausente ou `undefined` mantém o valor atual. */
export type ProfileChanges = PersonalDataChanges & {
  name?: string | undefined;
  passwordHash?: string | undefined;
};

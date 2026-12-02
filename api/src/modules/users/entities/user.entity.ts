import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserRole } from '../../../common/types/user-role.js';

@Entity('users')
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

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}

export type NewUser = Pick<User, 'name' | 'email' | 'passwordHash' | 'role'>;
export type UserChanges = Partial<Pick<User, 'role' | 'isActive'>>;
/** Campo ausente ou `undefined` mantém o valor atual. */
export type ProfileChanges = { name?: string | undefined; passwordHash?: string | undefined };

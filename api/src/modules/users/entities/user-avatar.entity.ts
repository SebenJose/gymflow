import { Column, Entity, JoinColumn, OneToOne, PrimaryColumn, type Relation } from 'typeorm';
import { AVATAR_MIME_TYPES, type AvatarMimeType } from '../avatar-image.js';
import { User } from './user.entity.js';

/**
 * Foto de perfil, guardada no próprio Postgres. Fica fora de `users` para que nenhuma consulta de
 * usuário carregue a imagem; `users.avatar_updated_at` diz se há foto e versiona a URL.
 */
@Entity('user_avatars')
export class UserAvatar {
  @PrimaryColumn({ name: 'user_id', type: 'uuid', primaryKeyConstraintName: 'pk_user_avatars' })
  userId: string;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id', foreignKeyConstraintName: 'fk_user_avatars_user' })
  user: Relation<User>;

  @Column({
    name: 'mime_type',
    type: 'enum',
    enum: AVATAR_MIME_TYPES,
    enumName: 'avatar_mime_type',
  })
  mimeType: AvatarMimeType;

  @Column({ type: 'bytea' })
  content: Buffer;
}

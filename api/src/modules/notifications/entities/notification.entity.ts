import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { NotificationType } from '../notification-type.js';

/**
 * Notificação do sino, uma por destinatário. `dedupeKey` evita repetir o mesmo lembrete de
 * mensalidade a cada consulta: o índice único só vale quando ela existe.
 */
@Entity('notifications')
@Index('uq_notifications_recipient_key', ['recipientId', 'dedupeKey'], {
  unique: true,
  where: '"dedupe_key" IS NOT NULL',
})
@Index('idx_notifications_recipient_created', ['recipientId', 'createdAt'])
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'recipient_id', type: 'uuid' })
  recipientId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'recipient_id', foreignKeyConstraintName: 'fk_notifications_recipient' })
  recipient: Relation<User>;

  @Column({ type: 'enum', enum: NotificationType, enumName: 'notification_type' })
  type: NotificationType;

  @Column({ length: 120 })
  title: string;

  @Column({ length: 300 })
  body: string;

  /** Tela do front que a notificação abre. */
  @Column({ type: 'varchar', length: 200, nullable: true })
  link: string | null;

  @Column({ name: 'dedupe_key', type: 'varchar', length: 80, nullable: true })
  dedupeKey: string | null;

  @Column({ name: 'read_at', type: 'timestamptz', nullable: true })
  readAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}

/** Conteúdo de uma notificação, antes de escolher os destinatários. */
export type NotificationMessage = Pick<Notification, 'type' | 'title' | 'body' | 'link'> & {
  dedupeKey?: string | undefined;
};

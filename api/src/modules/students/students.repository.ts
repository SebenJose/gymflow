import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import type { DataSource } from 'typeorm';
import { UserRole } from '../../common/types/user-role.js';
import { SubscriptionStatus } from '../subscriptions/subscription-status.js';
import type { StudentOverview } from './student-overview.js';
import { toStudentOverview } from './student-overview-row.js';

// Uma consulta para a lista inteira: as contagens saem de subconsultas por aluno, sem N+1.
// $1 papel; $2 e $3 status da matrícula vigente; $4 hoje; $5 dias da janela; $6 aluno (opcional).
const OVERVIEW_SQL = `
  SELECT u.id, u.name, u.email, u.is_active,
    to_char(u.birth_date, 'YYYY-MM-DD') AS birth_date,
    u.monthly_workout_goal::int AS monthly_workout_goal,
    p.name AS plan_name,
    s.status::text AS subscription_status,
    (SELECT count(*) FROM workouts w WHERE w.student_id = u.id)::int AS workout_count,
    (SELECT max(w.updated_at) FROM workouts w WHERE w.student_id = u.id) AS workouts_updated_at,
    (SELECT max(c.completed_at) FROM exercise_completions c WHERE c.student_id = u.id)
      AS last_trained_at,
    (SELECT count(DISTINCT c.completed_on) FROM exercise_completions c
      WHERE c.student_id = u.id AND c.completed_on > $4::date - $5::int)::int
      AS recent_training_days
  FROM users u
  LEFT JOIN subscriptions s ON s.student_id = u.id AND s.status::text IN ($2, $3)
  LEFT JOIN plans p ON p.id = s.plan_id
  WHERE u.role::text = $1 AND ($6::uuid IS NULL OR u.id = $6::uuid)
  ORDER BY u.name, u.id`;

export type OverviewWindow = { today: string; days: number };

@Injectable()
export class StudentsRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  /** Alunos em ordem de nome; com `studentId`, só ele (lista vazia se não for aluno). */
  async findOverviews(window: OverviewWindow, studentId?: string): Promise<StudentOverview[]> {
    const rows: unknown = await this.dataSource.query(OVERVIEW_SQL, [
      UserRole.Student,
      SubscriptionStatus.Active,
      SubscriptionStatus.Suspended,
      window.today,
      window.days,
      studentId ?? null,
    ]);
    if (!Array.isArray(rows)) throw new Error('Resumo de alunos: resposta inválida');
    return rows.map(toStudentOverview);
  }
}

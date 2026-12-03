import type { User } from '../entities/user.entity.js';

/** Nome e id de uma pessoa ligada a um registro (aluno, instrutor), sem dados da conta. */
export type PersonSummary = { id: string; name: string };

export function toPersonSummary(user: User): PersonSummary {
  return { id: user.id, name: user.name };
}

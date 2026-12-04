import type { User } from '../../users/entities/user.entity.js';

/** Instrutor que atua numa unidade: só o necessário para escolhê-lo numa aula. */
export class UnitInstructorResponseDto {
  readonly id: string;
  readonly name: string;

  constructor(user: User) {
    this.id = user.id;
    this.name = user.name;
  }
}

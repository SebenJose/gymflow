import { UserResponseDto } from '../../users/dto/user-response.dto.js';

/** Corpo de login e cadastro. O token não vai no corpo: segue no cookie `httpOnly` da sessão. */
export class AuthResponseDto {
  constructor(readonly user: UserResponseDto) {}
}

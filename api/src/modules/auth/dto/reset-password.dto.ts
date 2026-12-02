import { IsString, Matches } from 'class-validator';
import { INVALID_RESET_LINK_MESSAGE } from '../password-reset.service.js';
import { IsNewPassword } from './is-new-password.decorator.js';

/** 32 bytes em base64url, sem preenchimento, ocupam exatamente 43 caracteres. */
const RESET_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export class ResetPasswordDto {
  @IsString({ message: INVALID_RESET_LINK_MESSAGE })
  @Matches(RESET_TOKEN_PATTERN, { message: INVALID_RESET_LINK_MESSAGE })
  token: string;

  @IsNewPassword()
  password: string;
}

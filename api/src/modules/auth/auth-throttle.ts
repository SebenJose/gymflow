import type { ThrottlerModuleOptions } from '@nestjs/throttler';

// Forma em objeto (não a lista de throttlers), para os testes poderem estender as opções.
type ThrottlerModuleObjectOptions = Extract<ThrottlerModuleOptions, { throttlers: unknown }>;

/** Tentativas aceitas por IP, em cada rota de autenticação, dentro da janela. */
export const AUTH_THROTTLE_LIMIT = 5;
export const AUTH_THROTTLE_TTL_MS = 60_000;
export const AUTH_THROTTLE_MESSAGE = 'Muitas tentativas. Aguarde um minuto e tente de novo';

/**
 * Limite contra força bruta em login e cadastro. O contador é por IP e por rota (a chave do
 * throttler inclui controller e handler), então login e cadastro não dividem a mesma cota.
 */
export const AUTH_THROTTLER_OPTIONS: ThrottlerModuleObjectOptions = {
  errorMessage: AUTH_THROTTLE_MESSAGE,
  throttlers: [{ limit: AUTH_THROTTLE_LIMIT, ttl: AUTH_THROTTLE_TTL_MS }],
};

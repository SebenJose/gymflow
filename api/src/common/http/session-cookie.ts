import type { CookieOptions } from 'express';
import { API_GLOBAL_PREFIX } from './api-prefix.js';

/** Cookie `httpOnly` que guarda o JWT da sessão; o JavaScript do front não o enxerga. */
export const SESSION_COOKIE_NAME = 'gymflow_session';

/**
 * Atributos comuns a gravar e a limpar o cookie (o navegador só apaga um cookie com o mesmo
 * `Path`). Sem token CSRF de propósito: `SameSite=Lax` não envia o cookie em POST/PATCH/DELETE
 * vindos de outro site (só em navegação GET de topo, e nenhuma rota GET altera dados) e o CORS
 * só aceita a origem do front (`WEB_URL`, com credenciais).
 */
export function sessionCookieOptions(isProduction: boolean): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    // Em dev o front e a API rodam em http://localhost; em produção o cookie só trafega em HTTPS.
    secure: isProduction,
    path: `/${API_GLOBAL_PREFIX}`,
  };
}

import type { MailMessage } from '../mail/mailer.js';

/** Caminho da tela do front que recebe o token e pede a senha nova. */
export const RESET_PASSWORD_PATH = '/redefinir-senha';

export type PasswordResetEmailInput = {
  to: string;
  name: string;
  webUrl: string;
  token: string;
  validMinutes: number;
};

/** Link da tela de redefinição com o token na query. */
export function passwordResetLink(webUrl: string, token: string): string {
  const url = new URL(RESET_PASSWORD_PATH, webUrl);
  url.searchParams.set('token', token);
  return url.toString();
}

/** E-mail de redefinição de senha: texto simples e um HTML mínimo com o mesmo conteúdo. */
export function passwordResetEmail({
  to,
  name,
  webUrl,
  token,
  validMinutes,
}: PasswordResetEmailInput): MailMessage {
  const link = passwordResetLink(webUrl, token);
  const greeting = `Olá, ${name}!`;
  const intro = 'Recebemos um pedido para redefinir a senha da sua conta no GymFlow.';
  const validity = `O link vale por ${validMinutes} minutos e só pode ser usado uma vez.`;
  const ignore = 'Se você não fez esse pedido, ignore este e-mail: sua senha continua a mesma.';
  return {
    to,
    subject: 'Redefinição de senha do GymFlow',
    text: [
      greeting,
      '',
      intro,
      `Para criar uma senha nova, acesse: ${link}`,
      '',
      validity,
      ignore,
    ].join('\n'),
    html: [
      `<p>${escapeHtml(greeting)}</p>`,
      `<p>${intro}</p>`,
      `<p><a href="${escapeHtml(link)}">Criar uma senha nova</a></p>`,
      `<p>${validity}</p>`,
      `<p>${ignore}</p>`,
    ].join('\n'),
  };
}

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** O nome é digitado pelo usuário no cadastro: escapado, não vira HTML no e-mail. */
function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}

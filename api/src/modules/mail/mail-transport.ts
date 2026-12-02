/** Lê uma variável de ambiente; `undefined` quando ausente. */
export type EnvReader = (key: string) => string | undefined;

/** Envio sem rede: o nodemailer só serializa a mensagem em JSON. */
export type JsonTransportOptions = { jsonTransport: true };

export type SmtpTransportOptions = {
  host: string;
  port: number;
  secure: boolean;
  auth?: { user: string; pass: string };
};

export type MailTransportOptions = JsonTransportOptions | SmtpTransportOptions;

export const DEFAULT_MAIL_FROM = 'GymFlow <nao-responda@gymflow.dev>';
const DEFAULT_SMTP_PORT = 587;
const MAX_TCP_PORT = 65_535;

/**
 * Decide o transporte a partir do ambiente. Fora de produção, sem `SMTP_HOST`, usa o JSON
 * (dev sem Mailpit, testes); em produção o `SMTP_HOST` é obrigatório, para a API não fingir
 * que enviou e-mails que ninguém vai receber.
 */
export function mailTransportOptions(env: EnvReader): MailTransportOptions {
  const host = nonEmpty(env('SMTP_HOST'));
  if (host === undefined) {
    if (env('NODE_ENV') === 'production') {
      throw new Error('SMTP_HOST não definida: obrigatória em produção para enviar e-mails.');
    }
    return { jsonTransport: true };
  }
  const user = nonEmpty(env('SMTP_USER'));
  return {
    host,
    port: parsePort(env('SMTP_PORT')),
    secure: env('SMTP_SECURE') === 'true',
    ...(user === undefined ? {} : { auth: { user, pass: env('SMTP_PASSWORD') ?? '' } }),
  };
}

/** Remetente dos e-mails (`MAIL_FROM`), com um padrão para dev. */
export function mailFrom(env: EnvReader): string {
  return nonEmpty(env('MAIL_FROM')) ?? DEFAULT_MAIL_FROM;
}

function parsePort(value: string | undefined): number {
  const raw = nonEmpty(value);
  if (raw === undefined) {
    return DEFAULT_SMTP_PORT;
  }
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > MAX_TCP_PORT) {
    throw new Error(`SMTP_PORT inválida: "${raw}".`);
  }
  return port;
}

function nonEmpty(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed === undefined || trimmed === '' ? undefined : trimmed;
}

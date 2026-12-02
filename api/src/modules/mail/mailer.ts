/** E-mail já montado: o remetente vem da configuração do envio, não de quem chama. */
export type MailMessage = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

/** Abstração do envio de e-mail, para os services não dependerem do transporte (SMTP, JSON…). */
export abstract class Mailer {
  abstract send(message: MailMessage): Promise<void>;
}

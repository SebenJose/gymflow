import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { type Transporter } from 'nodemailer';
import { type MailMessage, Mailer } from './mailer.js';
import { type EnvReader, mailFrom, mailTransportOptions } from './mail-transport.js';

/** Envia pelo nodemailer: SMTP quando configurado; fora de produção, sem SMTP, JSON sem rede. */
@Injectable()
export class NodemailerMailer extends Mailer implements OnModuleDestroy {
  private readonly transporter: Transporter;
  private readonly from: string;

  constructor(config: ConfigService) {
    super();
    const env: EnvReader = (key) => config.get<string>(key);
    const options = mailTransportOptions(env);
    // Uma chamada por formato: o `createTransport` escolhe o transporte pela sobrecarga.
    this.transporter =
      'jsonTransport' in options
        ? nodemailer.createTransport(options)
        : nodemailer.createTransport(options);
    this.from = mailFrom(env);
  }

  async send(message: MailMessage): Promise<void> {
    await this.transporter.sendMail({ from: this.from, ...message });
  }

  /** Fecha as conexões SMTP abertas, para a app encerrar sem pendências. */
  onModuleDestroy(): void {
    this.transporter.close();
  }
}

import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { type Transporter } from 'nodemailer';
import type { EnvConfig } from '../../../config/env.schema';
import type { EmailSenderPort, PasswordResetEmailPayload } from '../domain/email-sender.port';

@Injectable()
export class SmtpEmailSender implements EmailSenderPort {
  private readonly logger = new Logger(SmtpEmailSender.name);
  private readonly transporter: Transporter;
  private readonly fromAddress: string;
  private readonly nodeEnv: EnvConfig['NODE_ENV'];

  constructor(private readonly configService: ConfigService<EnvConfig, true>) {
    this.nodeEnv = this.configService.get('NODE_ENV', { infer: true });
    this.fromAddress = this.configService.get('SMTP_FROM', { infer: true });
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('SMTP_HOST', { infer: true }),
      port: this.configService.get('SMTP_PORT', { infer: true }),
      secure: false,
    });
  }

  async sendPasswordResetEmail(payload: PasswordResetEmailPayload): Promise<void> {
    if (this.nodeEnv === 'test') {
      this.logger.debug(`Test mode: skipping SMTP dispatch for ${payload.to}`);
      return;
    }

    try {
      await this.transporter.sendMail({
        from: this.fromAddress,
        to: payload.to,
        subject: 'CRM Ventas — Restablecimiento de contraseña',
        text: [
          `Hola ${payload.firstName},`,
          '',
          'Recibimos una solicitud para restablecer tu contraseña.',
          `Utiliza el siguiente enlace (válido por ${payload.expiresInMinutes} minutos):`,
          payload.resetUrl,
          '',
          'Si no solicitaste este cambio, puedes ignorar este mensaje.',
        ].join('\n'),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown SMTP error';
      this.logger.warn(`Failed to dispatch password reset email via SMTP: ${message}`);
    }
  }
}

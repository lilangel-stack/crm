import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuditModule } from '../audit/audit.module';
import { AuthService } from './application/auth.service';
import { AUTH_REPOSITORY } from './domain/auth.repository';
import { EMAIL_SENDER_PORT } from './domain/email-sender.port';
import { PASSWORD_HASHER_PORT } from './domain/password-hasher.port';
import { Argon2PasswordHasher } from './infrastructure/argon2-password.hasher';
import { PrismaAuthRepository } from './infrastructure/prisma-auth.repository';
import { SmtpEmailSender } from './infrastructure/smtp-email.sender';
import { AuthController } from './presentation/auth.controller';

@Module({
  imports: [JwtModule.register({}), AuditModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    {
      provide: AUTH_REPOSITORY,
      useClass: PrismaAuthRepository,
    },
    {
      provide: PASSWORD_HASHER_PORT,
      useClass: Argon2PasswordHasher,
    },
    {
      provide: EMAIL_SENDER_PORT,
      useClass: SmtpEmailSender,
    },
  ],
  exports: [AuthService, PASSWORD_HASHER_PORT],
})
export class AuthModule {}

import { Global, Module } from '@nestjs/common';
import { PASSWORD_HASHER_PORT } from '../../modules/auth/domain/password-hasher.port';
import { Argon2PasswordHasher } from '../../modules/auth/infrastructure/argon2-password.hasher';

@Global()
@Module({
  providers: [
    {
      provide: PASSWORD_HASHER_PORT,
      useClass: Argon2PasswordHasher,
    },
  ],
  exports: [PASSWORD_HASHER_PORT],
})
export class SecurityModule {}

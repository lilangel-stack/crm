import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, MaxLength } from 'class-validator';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'cliente@crm.local' })
  @IsEmail()
  @MaxLength(255)
  email: string;
}

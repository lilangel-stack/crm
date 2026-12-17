import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class CreateRoleDto {
  @ApiProperty({ example: 'SALES_MANAGER' })
  @IsString()
  @MinLength(2)
  @MaxLength(40)
  @Matches(/^[A-Za-z][A-Za-z0-9_]*$/, {
    message: 'code must start with a letter and contain only letters, numbers, and underscores.',
  })
  code: string;

  @ApiProperty({ example: 'Gerente Comercial' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name: string;

  @ApiPropertyOptional({ example: 'Supervisa equipos de ventas y reportes.' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;
}

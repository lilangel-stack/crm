import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsDefined, IsOptional, IsString, MaxLength } from 'class-validator';
import type { SettingValue } from '../../domain/system-setting.entity';

export class UpdateSystemSettingDto {
  @ApiPropertyOptional({
    description: 'New typed value for the setting (boolean, string, number or object)',
    example: false,
  })
  @IsOptional()
  @IsDefined()
  value?: SettingValue;

  @ApiPropertyOptional({ example: 'Permite el registro público de clientes.' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}

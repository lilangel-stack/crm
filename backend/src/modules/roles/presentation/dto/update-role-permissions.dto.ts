import { ApiProperty } from '@nestjs/swagger';
import { ArrayUnique, IsArray, IsString } from 'class-validator';

export class UpdateRolePermissionsDto {
  @ApiProperty({
    type: [String],
    example: ['customers:read:assigned', 'sales:read', 'sales:manage'],
  })
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  permissions: string[];
}

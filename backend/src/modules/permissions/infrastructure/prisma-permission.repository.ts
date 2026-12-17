import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import type { PermissionEntity } from '../domain/permission.entity';
import type { PermissionRepository } from '../domain/permission.repository';

@Injectable()
export class PrismaPermissionRepository implements PermissionRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<PermissionEntity[]> {
    return this.prisma.permission.findMany({
      orderBy: [{ resource: 'asc' }, { action: 'asc' }],
    });
  }

  findByCodes(codes: string[]): Promise<PermissionEntity[]> {
    if (codes.length === 0) {
      return Promise.resolve([]);
    }
    return this.prisma.permission.findMany({
      where: {
        code: { in: codes },
      },
    });
  }
}

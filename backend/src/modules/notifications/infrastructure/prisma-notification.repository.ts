import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../../database/prisma.service';
import type {
  CreateNotificationInput,
  ListNotificationsFilter,
  NotificationEntity,
} from '../domain/notification.entity';
import type { NotificationRepository } from '../domain/notification.repository';

@Injectable()
export class PrismaNotificationRepository implements NotificationRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(input: CreateNotificationInput): Promise<NotificationEntity> {
    return this.prisma.notification.create({
      data: {
        recipientUserId: input.recipientUserId,
        type: input.type,
        title: input.title,
        message: input.message,
        entityType: input.entityType ?? null,
        entityId: input.entityId ?? null,
      },
    });
  }

  findById(id: string): Promise<NotificationEntity | null> {
    return this.prisma.notification.findUnique({ where: { id } });
  }

  async findPaginated(
    filter: ListNotificationsFilter,
  ): Promise<{ items: NotificationEntity[]; total: number }> {
    const where: Prisma.NotificationWhereInput = {
      recipientUserId: filter.recipientUserId,
      ...(filter.unreadOnly ? { isRead: false } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        orderBy: [{ isRead: 'asc' }, { createdAt: 'desc' }],
        skip: (filter.page - 1) * filter.limit,
        take: filter.limit,
      }),
      this.prisma.notification.count({ where }),
    ]);

    return { items, total };
  }

  countUnread(recipientUserId: string): Promise<number> {
    return this.prisma.notification.count({
      where: { recipientUserId, isRead: false },
    });
  }

  markAsRead(id: string): Promise<NotificationEntity> {
    return this.prisma.notification.update({
      where: { id },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async markAllAsRead(recipientUserId: string): Promise<number> {
    const result = await this.prisma.notification.updateMany({
      where: { recipientUserId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
    return result.count;
  }
}

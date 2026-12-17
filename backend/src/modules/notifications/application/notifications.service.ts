import { Inject, Injectable } from '@nestjs/common';
import { createPaginatedResponse } from '../../../common/dto/paginated-response.dto';
import {
  EntityNotFoundException,
  ForbiddenResourceException,
} from '../../../common/exceptions/domain.exception';
import type { ApiSuccessResponse, PaginationMeta } from '../../../common/types/api-response.type';
import type {
  CreateNotificationInput,
  NotificationEntity,
} from '../domain/notification.entity';
import {
  NOTIFICATION_REPOSITORY,
  type NotificationRepository,
} from '../domain/notification.repository';

@Injectable()
export class NotificationsService {
  constructor(
    @Inject(NOTIFICATION_REPOSITORY)
    private readonly notificationRepository: NotificationRepository,
  ) {}

  send(input: CreateNotificationInput): Promise<NotificationEntity> {
    return this.notificationRepository.create(input);
  }

  async listForUser(
    userId: string,
    query: { page: number; limit: number; unreadOnly?: boolean },
  ): Promise<ApiSuccessResponse<NotificationEntity[], PaginationMeta>> {
    const { items, total } = await this.notificationRepository.findPaginated({
      recipientUserId: userId,
      page: query.page,
      limit: query.limit,
      unreadOnly: query.unreadOnly,
    });
    return createPaginatedResponse(items, total, query.page, query.limit);
  }

  async getUnreadCount(userId: string): Promise<{ unreadCount: number }> {
    const unreadCount = await this.notificationRepository.countUnread(userId);
    return { unreadCount };
  }

  async markAsRead(id: string, userId: string): Promise<NotificationEntity> {
    const existing = await this.notificationRepository.findById(id);
    if (!existing) {
      throw new EntityNotFoundException('Notification', id);
    }

    if (existing.recipientUserId !== userId) {
      throw new ForbiddenResourceException(
        'You can only mark your own notifications as read.',
      );
    }

    if (existing.isRead) {
      return existing;
    }

    return this.notificationRepository.markAsRead(id);
  }

  async markAllAsRead(userId: string): Promise<{ updatedCount: number }> {
    const updatedCount = await this.notificationRepository.markAllAsRead(userId);
    return { updatedCount };
  }
}

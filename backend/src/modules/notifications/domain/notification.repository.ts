import type {
  CreateNotificationInput,
  ListNotificationsFilter,
  NotificationEntity,
} from './notification.entity';

export const NOTIFICATION_REPOSITORY = Symbol('NOTIFICATION_REPOSITORY');

export interface NotificationRepository {
  create(input: CreateNotificationInput): Promise<NotificationEntity>;
  findById(id: string): Promise<NotificationEntity | null>;
  findPaginated(
    filter: ListNotificationsFilter,
  ): Promise<{ items: NotificationEntity[]; total: number }>;
  countUnread(recipientUserId: string): Promise<number>;
  markAsRead(id: string): Promise<NotificationEntity>;
  markAllAsRead(recipientUserId: string): Promise<number>;
}

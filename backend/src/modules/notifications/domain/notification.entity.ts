export interface NotificationEntity {
  id: string;
  recipientUserId: string;
  type: string;
  title: string;
  message: string;
  entityType: string | null;
  entityId: string | null;
  isRead: boolean;
  readAt: Date | null;
  createdAt: Date;
}

export interface CreateNotificationInput {
  recipientUserId: string;
  type: string;
  title: string;
  message: string;
  entityType?: string | null;
  entityId?: string | null;
}

export interface ListNotificationsFilter {
  recipientUserId: string;
  page: number;
  limit: number;
  unreadOnly?: boolean;
}

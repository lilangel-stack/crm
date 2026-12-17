import {
  EntityNotFoundException,
  ForbiddenResourceException,
} from '../../../common/exceptions/domain.exception';
import type { NotificationEntity } from '../domain/notification.entity';
import type { NotificationRepository } from '../domain/notification.repository';
import { NotificationsService } from './notifications.service';

describe('NotificationsService', () => {
  let service: NotificationsService;
  let repository: jest.Mocked<NotificationRepository>;

  const sampleNotification: NotificationEntity = {
    id: 'notif-1',
    recipientUserId: 'user-owner',
    type: 'TASK_ASSIGNED',
    title: 'Nueva tarea asignada',
    message: 'Se te ha asignado la tarea de seguimiento.',
    entityType: 'Task',
    entityId: 'task-1',
    isRead: false,
    readAt: null,
    createdAt: new Date('2026-12-17T10:00:00.000Z'),
  };

  beforeEach(() => {
    repository = {
      create: jest.fn(),
      findById: jest.fn(),
      findPaginated: jest.fn(),
      countUnread: jest.fn(),
      markAsRead: jest.fn(),
      markAllAsRead: jest.fn(),
    };
    service = new NotificationsService(repository);
  });

  it('rejects marking another user notification as read with ForbiddenResourceException', async () => {
    repository.findById.mockResolvedValue(sampleNotification);

    await expect(service.markAsRead('notif-1', 'user-attacker')).rejects.toThrow(
      ForbiddenResourceException,
    );
    expect(repository.markAsRead).not.toHaveBeenCalled();
  });

  it('throws EntityNotFoundException when notification does not exist', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(service.markAsRead('missing-id', 'user-owner')).rejects.toThrow(
      EntityNotFoundException,
    );
  });

  it('marks unread notification as read for its owner', async () => {
    const readNotification: NotificationEntity = {
      ...sampleNotification,
      isRead: true,
      readAt: new Date('2026-12-17T10:05:00.000Z'),
    };
    repository.findById.mockResolvedValue(sampleNotification);
    repository.markAsRead.mockResolvedValue(readNotification);

    const result = await service.markAsRead('notif-1', 'user-owner');

    expect(result.isRead).toBe(true);
    expect(repository.markAsRead).toHaveBeenCalledWith('notif-1');
  });

  it('returns paginated list scoped strictly to recipient user', async () => {
    repository.findPaginated.mockResolvedValue({ items: [sampleNotification], total: 1 });

    const res = await service.listForUser('user-owner', { page: 1, limit: 10, unreadOnly: true });

    expect(repository.findPaginated).toHaveBeenCalledWith({
      recipientUserId: 'user-owner',
      page: 1,
      limit: 10,
      unreadOnly: true,
    });
    expect(res.data).toHaveLength(1);
    expect(res.meta?.total).toBe(1);
  });
});

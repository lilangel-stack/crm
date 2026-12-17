import { useCallback, useEffect, useState } from 'react';
import { useToast } from '../../components/feedback/useToast';
import { Badge, Button, Card, EmptyState, LoadingState } from '../../components/ui';
import { BellIcon } from '../../components/ui/Icons';
import { ApiClientError } from '../../services/http-client';
import { notificationsService } from '../../services/notifications.service';
import type { NotificationItem } from '../../types/insights.types';

export function NotificationsPage() {
  const { notify } = useToast();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await notificationsService.listNotifications({ page: 1, limit: 30 });
      setItems(res.data);
    } catch (err) {
      notify({
        title: 'Error cargando notificaciones',
        description: err instanceof ApiClientError ? err.message : 'Error de conexión.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const handleMarkRead = async (id: string): Promise<void> => {
    try {
      const updated = await notificationsService.markAsRead(id);
      setItems((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
    } catch (err) {
      notify({
        title: 'No se pudo marcar como leída',
        description: err instanceof ApiClientError ? err.message : 'Error inesperado.',
        variant: 'error',
      });
    }
  };

  const handleMarkAll = async (): Promise<void> => {
    setMarkingAll(true);
    try {
      await notificationsService.markAllAsRead();
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
      notify({ title: 'Notificaciones actualizadas', variant: 'success' });
    } catch (err) {
      notify({
        title: 'Error actualizando notificaciones',
        description: err instanceof ApiClientError ? err.message : 'Error inesperado.',
        variant: 'error',
      });
    } finally {
      setMarkingAll(false);
    }
  };

  if (loading) {
    return <LoadingState message="Cargando tus notificaciones..." />;
  }

  const unreadCount = items.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Notificaciones</h1>
          <p className="mt-1 text-sm text-slate-500">
            Alertas privadas dirigidas exclusivamente a tu cuenta ({unreadCount} sin leer).
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" loading={markingAll} onClick={() => void handleMarkAll()}>
            Marcar todas como leídas
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <Card>
          <EmptyState
            icon={<BellIcon className="h-6 w-6" />}
            title="No tienes notificaciones"
            description="Cuando recibas asignaciones o avisos relevantes aparecerán aquí."
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card
              key={item.id}
              className={item.isRead ? 'bg-white' : 'border-blue-200 bg-blue-50/40'}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant={item.isRead ? 'neutral' : 'info'} dot={!item.isRead}>
                      {item.isRead ? 'Leída' : 'Nueva'}
                    </Badge>
                    <h2 className="text-sm font-semibold text-slate-900">{item.title}</h2>
                  </div>
                  <p className="text-sm text-slate-600">{item.message}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(item.createdAt).toLocaleString('es-CO')}
                  </p>
                </div>

                {!item.isRead && (
                  <Button variant="outline" size="sm" onClick={() => void handleMarkRead(item.id)}>
                    Marcar leída
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { useToast } from '../../components/feedback/useToast';
import { Badge, Button, Card, CardHeader, Input, LoadingState, Select } from '../../components/ui';
import { ApiClientError } from '../../services/http-client';
import { settingsService } from '../../services/settings.service';
import type { SettingValue, SystemSettingItem } from '../../types/admin.types';

export function SettingsPage() {
  const { notify } = useToast();
  const [settings, setSettings] = useState<SystemSettingItem[]>([]);
  const [drafts, setDrafts] = useState<Record<string, SettingValue>>({});
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const items = await settingsService.listSettings();
      setSettings(items);
      const nextDrafts: Record<string, SettingValue> = {};
      for (const item of items) {
        nextDrafts[item.key] = item.value;
      }
      setDrafts(nextDrafts);
    } catch (err) {
      notify({
        title: 'Error cargando configuración',
        description: err instanceof ApiClientError ? err.message : 'Error de conexión.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const handleSave = async (item: SystemSettingItem): Promise<void> => {
    setSavingKey(item.key);
    try {
      const updated = await settingsService.updateSetting(item.key, {
        value: drafts[item.key],
      });
      setSettings((prev) => prev.map((entry) => (entry.key === updated.key ? updated : entry)));
      setDrafts((prev) => ({ ...prev, [updated.key]: updated.value }));
      notify({
        title: 'Configuración actualizada',
        description: `Se actualizó "${updated.key}" y se registró en auditoría.`,
        variant: 'success',
      });
    } catch (err) {
      notify({
        title: 'No se pudo guardar el parámetro',
        description: err instanceof ApiClientError ? err.message : 'Error inesperado.',
        variant: 'error',
      });
    } finally {
      setSavingKey(null);
    }
  };

  if (loading) {
    return <LoadingState message="Cargando configuración general..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Configuración General</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Parámetros globales de la plataforma CRM. Cada modificación queda registrada en auditoría.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {settings.map((item) => {
          const currentDraft = drafts[item.key];
          const isSaving = savingKey === item.key;

          return (
            <Card key={item.id}>
              <CardHeader
                title={item.key}
                description={item.description ?? undefined}
                action={
                  <div className="flex items-center gap-2">
                    <Badge variant="neutral">{item.category}</Badge>
                    {item.isPublic && <Badge variant="info">Público</Badge>}
                  </div>
                }
              />

              <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end">
                <div className="flex-1">
                  {typeof currentDraft === 'boolean' ? (
                    <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-white/[0.10] bg-[#161619] px-3.5 py-2.5 text-sm font-medium text-zinc-200">
                      <input
                        type="checkbox"
                        checked={currentDraft}
                        onChange={(e) =>
                          setDrafts((prev) => ({ ...prev, [item.key]: e.target.checked }))
                        }
                        className="h-4 w-4 rounded border-white/20 bg-zinc-900 accent-white"
                      />
                      <span>{currentDraft ? 'Habilitado' : 'Deshabilitado'}</span>
                    </label>
                  ) : item.key === 'default_currency' ? (
                    <Select
                      label="Moneda predeterminada"
                      value={String(currentDraft)}
                      onChange={(e) =>
                        setDrafts((prev) => ({ ...prev, [item.key]: e.target.value }))
                      }
                      options={[
                        { value: 'USD', label: 'USD — Dólar estadounidense' },
                        { value: 'EUR', label: 'EUR — Euro' },
                        { value: 'COP', label: 'COP — Peso colombiano' },
                        { value: 'MXN', label: 'MXN — Peso mexicano' },
                      ]}
                    />
                  ) : (
                    <Input
                      label="Valor"
                      value={
                        typeof currentDraft === 'string'
                          ? currentDraft
                          : JSON.stringify(currentDraft)
                      }
                      onChange={(e) =>
                        setDrafts((prev) => ({ ...prev, [item.key]: e.target.value }))
                      }
                    />
                  )}
                </div>

                <Button size="md" loading={isSaving} onClick={() => void handleSave(item)}>
                  Guardar
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

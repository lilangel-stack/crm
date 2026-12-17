import { expect, test } from '@playwright/test';

test.describe('CRM Phase 8 Dashboards, Audit, Reports, Notifications & Account Settings E2E', () => {
  test('ADMIN inspects live KPIs, Audit Logs and Global Reports', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Correo electrónico').fill('admin@crm.local');
    await page.getByLabel('Contraseña').fill('Admin1234!');
    await page.getByRole('button', { name: 'Entrar al sistema' }).click();
    await expect(page).toHaveURL(/\/admin$/);

    await expect(page.getByRole('heading', { name: 'Resumen Administrativo' })).toBeVisible();
    await expect(page.getByText('Usuarios activos')).toBeVisible();
    await expect(page.getByText('Pipeline por etapa')).toBeVisible();

    await page.getByRole('link', { name: 'Auditoría', exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/audit$/);
    await expect(page.getByRole('heading', { name: 'Auditoría del Sistema' })).toBeVisible();
    await expect(page.getByText('LOGIN_SUCCESS').first()).toBeVisible();

    await page.getByRole('link', { name: 'Reportes', exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/reports$/);
    await expect(page.getByText('Alcance Global')).toBeVisible();
    await expect(page.getByText('Tasa de conversión')).toBeVisible();
  });

  test('EMPLOYEE views live portfolio dashboard, scoped reports and notifications', async ({
    page,
  }) => {
    await page.goto('/login');
    await page.getByLabel('Correo electrónico').fill('empleado@crm.local');
    await page.getByLabel('Contraseña').fill('Empleado1234!');
    await page.getByRole('button', { name: 'Entrar al sistema' }).click();
    await expect(page).toHaveURL(/\/employee$/);

    await expect(page.getByRole('heading', { name: 'Panel de Empleado' })).toBeVisible();
    await expect(
      page.getByRole('region', { name: 'Indicadores operativos' }).getByText('Clientes asignados'),
    ).toBeVisible();

    await page.getByRole('link', { name: 'Indicadores', exact: true }).click();
    await expect(page).toHaveURL(/\/employee\/reports$/);
    await expect(page.getByText('Alcance Cartera')).toBeVisible();

    await page.goto('/employee/notifications');
    await expect(page.getByRole('heading', { name: 'Notificaciones', exact: true })).toBeVisible();
  });

  test('CLIENT registers, views live portal dashboard, notifications and updates password', async ({
    page,
  }) => {
    const email = `e2e-client-${Date.now()}@crm.local`;
    await page.goto('/register');
    await page.getByLabel('Nombre').fill('Sofía');
    await page.getByLabel('Apellido').fill('Mendoza');
    await page.getByLabel('Correo electrónico').fill(email);
    await page.getByLabel(/^Contraseña/).fill('ClientPass123!');
    await page.getByLabel('Confirmar contraseña').fill('ClientPass123!');
    await page.getByRole('button', { name: 'Registrar cuenta' }).click();
    await expect(page).toHaveURL(/\/client$/);

    await expect(page.getByRole('heading', { name: 'Portal de Cliente' })).toBeVisible();

    await page.getByRole('link', { name: 'Notificaciones', exact: true }).click();
    await expect(page).toHaveURL(/\/client\/notifications$/);
    await expect(page.getByRole('heading', { name: 'Notificaciones', exact: true })).toBeVisible();

    await page.getByRole('link', { name: 'Configuración de cuenta' }).click();
    await expect(page).toHaveURL(/\/client\/settings$/);
    await page.getByLabel('Contraseña actual').fill('ClientPass123!');
    await page.getByLabel(/^Nueva contraseña/).fill('NewClientPass456!');
    await page.getByLabel('Confirmar nueva contraseña').fill('NewClientPass456!');
    await page.getByRole('button', { name: 'Actualizar contraseña' }).click();
    await expect(page.getByText('Contraseña actualizada', { exact: true })).toBeVisible();
  });
});

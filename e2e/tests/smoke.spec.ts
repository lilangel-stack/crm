import { expect, test } from '@playwright/test';

test.describe('CRM Phase 4 Authentication, Sessions & RBAC E2E', () => {
  test('renders public landing page with live PostgreSQL health and protects private routes', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: /Gestiona tus clientes, ventas y operaciones/i }),
    ).toBeVisible();
    await expect(page.getByText('Backend y PostgreSQL operativos')).toBeVisible();

    // Unauthenticated navigation to /admin redirects to /login
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('ADMIN logs in, persists session across reload, views RBAC roles and logs out', async ({
    page,
  }) => {
    await page.goto('/login');
    await page.getByLabel('Correo electrónico').fill('admin@crm.local');
    await page.getByLabel('Contraseña').fill('Admin1234!');
    await page.getByRole('button', { name: 'Entrar al sistema' }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(
      page.getByRole('heading', { name: /Resumen Administrativo/i }),
    ).toBeVisible();

    // Session persists on reload via silent HttpOnly refresh cookie
    await page.reload();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByText('admin@crm.local').first()).toBeVisible();

    // Navigate to real RBAC Roles & Permissions management page
    await page.getByRole('link', { name: 'Roles y permisos' }).click();
    await expect(page).toHaveURL(/\/admin\/roles$/);
    await expect(page.getByRole('heading', { name: 'Roles y Permisos' })).toBeVisible();
    await expect(page.getByText('Permisos de Administrador')).toBeVisible();

    // Logout clears session and protects /admin again
    await page.getByRole('button', { name: 'Cerrar sesión' }).click();
    await expect(page).toHaveURL(/\/login$/);

    await page.goto('/admin');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('EMPLOYEE is redirected to /employee and gets 403 on /admin', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Correo electrónico').fill('empleado@crm.local');
    await page.getByLabel('Contraseña').fill('Empleado1234!');
    await page.getByRole('button', { name: 'Entrar al sistema' }).click();

    await expect(page).toHaveURL(/\/employee$/);
    await expect(page.getByRole('heading', { name: /Panel de Empleado/i })).toBeVisible();

    await page.goto('/admin');
    await expect(page).toHaveURL(/\/403$/);
    await expect(
      page.getByRole('heading', { name: /No tienes permisos para ver esta sección/i }),
    ).toBeVisible();
  });

  test('CLIENT is redirected to /client and gets 403 on /admin and /employee', async ({
    page,
  }) => {
    await page.goto('/login');
    await page.getByLabel('Correo electrónico').fill('cliente@crm.local');
    await page.getByLabel('Contraseña').fill('Cliente1234!');
    await page.getByRole('button', { name: 'Entrar al sistema' }).click();

    await expect(page).toHaveURL(/\/client$/);
    await expect(page.getByRole('heading', { name: /Portal de Cliente/i })).toBeVisible();

    await page.goto('/admin');
    await expect(page).toHaveURL(/\/403$/);

    await page.goto('/employee');
    await expect(page).toHaveURL(/\/403$/);
  });

  test('public self-registration creates a CLIENT account and redirects to /client', async ({
    page,
  }) => {
    const uniqueEmail = `e2e.client.${Date.now()}@example.com`;

    await page.goto('/register');
    await page.getByLabel('Nombre').fill('Camila');
    await page.getByLabel('Apellido').fill('Torres');
    await page.getByLabel('Correo electrónico').fill(uniqueEmail);
    await page.getByLabel(/^Contraseña/).fill('ClientPass123!');
    await page.getByLabel('Confirmar contraseña').fill('ClientPass123!');
    await page.getByRole('button', { name: 'Registrar cuenta' }).click();

    await expect(page).toHaveURL(/\/client$/);
    await expect(page.getByText(uniqueEmail).first()).toBeVisible();
  });
});

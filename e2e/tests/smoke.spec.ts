import { expect, test } from '@playwright/test';

test.describe('CRM Phase 3 UI Foundation & Live Connectivity', () => {
  test('renders public landing page with live PostgreSQL health and auth routes', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', {
        name: /Gestiona tus clientes, ventas y operaciones/i,
      }),
    ).toBeVisible();

    await expect(page.getByText('Backend y PostgreSQL operativos')).toBeVisible();

    await page.getByRole('link', { name: 'Iniciar sesión' }).first().click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();

    await page.getByRole('link', { name: 'Crear cuenta' }).click();
    await expect(page).toHaveURL(/\/register$/);
    await expect(page.getByRole('heading', { name: 'Crear cuenta' })).toBeVisible();

    await page.goto('/forgot-password');
    await expect(page.getByRole('heading', { name: 'Recuperar contraseña' })).toBeVisible();

    await page.goto('/403');
    await expect(
      page.getByRole('heading', { name: /No tienes permisos para ver esta sección/i }),
    ).toBeVisible();
  });

  test('verifies reusable UI kit (DataTable, Loading, Empty, Modal, Toast) and role layouts', async ({
    page,
  }) => {
    await page.goto('/admin');
    await expect(
      page.getByRole('heading', { name: /Resumen Administrativo/i }),
    ).toBeVisible();

    // Filter DataTable to empty state and reset
    const searchInput = page.getByRole('searchbox', { name: 'Buscar módulo o fase' });
    await searchInput.fill('inexistente-xyz');
    await expect(page.getByText('Sin módulos para ese filtro')).toBeVisible();
    await page.getByRole('button', { name: 'Restablecer filtros' }).click();
    await expect(page.getByText('Infraestructura y Salud API')).toBeVisible();

    // Toggle loading state skeleton
    await page.getByRole('button', { name: 'Probar estado carga' }).click();
    await expect(page.getByRole('status', { name: 'Cargando tabla' })).toBeVisible();
    await page.getByRole('button', { name: 'Ocultar carga' }).click();

    // Open modal, verify dialog, close with Escape
    await page.getByRole('button', { name: 'Probar modal y formulario' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();

    // Trigger Toast notification
    await page.getByRole('button', { name: 'Éxito' }).click();
    await expect(page.getByText('Operación completada')).toBeVisible();

    // Navigate to Employee and Client role layouts
    await page.goto('/employee');
    await expect(page.getByRole('heading', { name: /Panel de Empleado/i })).toBeVisible();

    await page.goto('/client');
    await expect(page.getByRole('heading', { name: /Portal de Cliente/i })).toBeVisible();
  });
});

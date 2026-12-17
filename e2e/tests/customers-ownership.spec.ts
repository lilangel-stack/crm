import { expect, test } from '@playwright/test';

test.describe('CRM Phase 6 Customers, Assignments & Client Portal E2E', () => {
  test('ADMIN creates and assigns a customer; EMPLOYEE sees only assigned; CLIENT updates own profile', async ({
    page,
  }) => {
    const suffix = Date.now();
    const companyName = `Empresa E2E ${suffix}`;
    const contactEmail = `contacto.${suffix}@empresa.local`;

    // 1. ADMIN creates a new customer and assigns EMP-001 (Sofía Comercial)
    await page.goto('/login');
    await page.getByLabel('Correo electrónico').fill('admin@crm.local');
    await page.getByLabel('Contraseña').fill('Admin1234!');
    await page.getByRole('button', { name: 'Entrar al sistema' }).click();
    await expect(page).toHaveURL(/\/admin$/);

    await page.getByRole('link', { name: 'Clientes' }).click();
    await expect(page).toHaveURL(/\/admin\/customers$/);

    await page.getByRole('button', { name: 'Nuevo cliente' }).click();
    const formDialog = page.getByRole('dialog');
    await formDialog.getByLabel('Nombre de empresa').fill(companyName);
    await formDialog.getByLabel(/^Nombre de contacto/).fill('Jorge');
    await formDialog.getByLabel(/^Apellido de contacto/).fill('Mora');
    await formDialog.getByLabel(/^Correo electrónico/).fill(contactEmail);
    await formDialog.getByRole('button', { name: 'Crear cliente' }).click();

    const row = page.locator('tr', { hasText: companyName });
    await expect(row).toBeVisible();

    await row.getByRole('button', { name: 'Asignar' }).click();
    const assignDialog = page.getByRole('dialog');
    await assignDialog
      .getByLabel('Asignar empleado')
      .selectOption({ label: 'EMP-001 — Sofía Comercial' });
    await assignDialog.getByRole('button', { name: 'Confirmar asignación' }).click();
    await expect(assignDialog.getByText('(EMP-001)')).toBeVisible();
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: 'Cerrar sesión' }).click();
    await expect(page).toHaveURL(/\/login$/);

    // 2. EMPLOYEE sees the assigned customer and does NOT see unassigned Pacífico Retail
    await page.getByLabel('Correo electrónico').fill('empleado@crm.local');
    await page.getByLabel('Contraseña').fill('Empleado1234!');
    await page.getByRole('button', { name: 'Entrar al sistema' }).click();
    await expect(page).toHaveURL(/\/employee$/);

    await page.getByRole('link', { name: 'Clientes asignados' }).click();
    await expect(page).toHaveURL(/\/employee\/customers$/);
    await expect(page.getByText(companyName)).toBeVisible();
    await expect(page.getByText('Pacífico Retail')).toHaveCount(0);

    await page.getByRole('button', { name: 'Cerrar sesión' }).click();
    await expect(page).toHaveURL(/\/login$/);

    // 3. CLIENT views and updates own profile in /client/profile
    await page.getByLabel('Correo electrónico').fill('cliente@crm.local');
    await page.getByLabel('Contraseña').fill('Cliente1234!');
    await page.getByRole('button', { name: 'Entrar al sistema' }).click();
    await expect(page).toHaveURL(/\/client$/);

    await page.getByRole('link', { name: 'Mi perfil' }).click();
    await expect(page).toHaveURL(/\/client\/profile$/);
    await expect(page.getByRole('heading', { name: 'Mi Perfil' })).toBeVisible();
    await expect(page.getByText('Sofía Comercial')).toBeVisible();

    const updatedAddress = `Calle E2E ${suffix}, Bogotá`;
    await page.getByLabel('Dirección').fill(updatedAddress);
    await page.getByRole('button', { name: 'Guardar cambios' }).click();
    await expect(page.getByText('Perfil actualizado')).toBeVisible();

    await page.reload();
    await expect(page.getByLabel('Dirección')).toHaveValue(updatedAddress);
  });
});

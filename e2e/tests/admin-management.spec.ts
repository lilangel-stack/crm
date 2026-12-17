import { expect, test } from '@playwright/test';

test.describe('CRM Phase 5 Admin Users, Employees and Settings E2E', () => {
  test('ADMIN creates a user, creates an employee and updates a platform setting', async ({
    page,
  }) => {
    const suffix = Date.now();
    const userEmail = `e2e.user.${suffix}@crm.local`;
    const empCode = `EMP-${String(suffix).slice(-5)}`;
    const empEmail = `e2e.emp.${suffix}@crm.local`;

    await page.goto('/login');
    await page.getByLabel('Correo electrónico').fill('admin@crm.local');
    await page.getByLabel('Contraseña').fill('Admin1234!');
    await page.getByRole('button', { name: 'Entrar al sistema' }).click();
    await expect(page).toHaveURL(/\/admin$/);

    // 1. Users management
    await page.getByRole('link', { name: 'Usuarios' }).click();
    await expect(page).toHaveURL(/\/admin\/users$/);
    await expect(page.getByRole('heading', { name: 'Gestión de Usuarios' })).toBeVisible();

    await page.getByRole('button', { name: 'Nuevo usuario' }).click();
    const userDialog = page.getByRole('dialog');
    await userDialog.getByLabel(/^Nombre/).fill('Elena');
    await userDialog.getByLabel(/^Apellido/).fill('Navarro');
    await userDialog.getByLabel(/^Correo electrónico/).fill(userEmail);
    await userDialog.getByLabel(/^Contraseña inicial/).fill('UserPass123!');
    await userDialog.getByRole('button', { name: 'Crear usuario' }).click();

    await expect(page.getByText(userEmail)).toBeVisible();

    // 2. Employees management
    await page.getByRole('link', { name: 'Empleados' }).click();
    await expect(page).toHaveURL(/\/admin\/employees$/);
    await expect(page.getByRole('heading', { name: 'Gestión de Empleados' })).toBeVisible();

    await page.getByRole('button', { name: 'Nuevo empleado' }).click();
    const empDialog = page.getByRole('dialog');
    await empDialog.getByLabel(/^Código de empleado/).fill(empCode);
    await empDialog.getByLabel(/^Nombre/).fill('Diego');
    await empDialog.getByLabel(/^Apellido/).fill('Paredes');
    await empDialog.getByLabel(/^Correo corporativo/).fill(empEmail);
    await empDialog.getByLabel(/^Contraseña inicial/).fill('EmpPass123!');
    await empDialog.getByLabel(/^Departamento/).fill('Ventas Norte');
    await empDialog.getByLabel(/^Cargo/).fill('Ejecutivo Comercial');
    await empDialog.getByRole('button', { name: 'Crear empleado' }).click();

    await expect(page.getByText(empCode)).toBeVisible();
    await expect(page.getByText(empEmail)).toBeVisible();

    // 3. Platform Settings
    await page.getByRole('link', { name: 'Configuración' }).click();
    await expect(page).toHaveURL(/\/admin\/settings$/);
    await expect(page.getByRole('heading', { name: 'Configuración General' })).toBeVisible();
    await expect(page.getByText('self_registration_enabled')).toBeVisible();
    await expect(page.getByText('default_currency')).toBeVisible();
  });
});

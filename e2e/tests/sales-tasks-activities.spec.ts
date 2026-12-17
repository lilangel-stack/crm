import { expect, test } from '@playwright/test';

test.describe('CRM Phase 7 Sales, Tasks and Activities Privacy E2E', () => {
  test('EMPLOYEE creates opportunity, completes task and logs internal/public activities; CLIENT sees only public', async ({
    page,
  }) => {
    const suffix = Date.now();
    const oppTitle = `Licencia Cloud ${suffix}`;
    const taskTitle = `Enviar contrato ${suffix}`;
    const internalSubject = `Nota privada margen ${suffix}`;
    const visibleSubject = `Reunión de avance ${suffix}`;

    // 1. Login as EMPLOYEE
    await page.goto('/login');
    await page.getByLabel('Correo electrónico').fill('empleado@crm.local');
    await page.getByLabel('Contraseña').fill('Empleado1234!');
    await page.getByRole('button', { name: 'Entrar al sistema' }).click();
    await expect(page).toHaveURL(/\/employee$/);

    // 2. Create Opportunity
    await page.getByRole('link', { name: 'Oportunidades' }).click();
    await expect(page).toHaveURL(/\/employee\/sales$/);
    await page.getByRole('button', { name: 'Nueva oportunidad' }).click();
    const oppDialog = page.getByRole('dialog');
    await oppDialog.getByLabel('Cliente').selectOption({ label: 'Andes Tech S.A.S.' });
    await oppDialog.getByLabel(/^Título de la oportunidad/).fill(oppTitle);
    await oppDialog.getByLabel(/^Monto estimado/).fill('12500');
    await oppDialog.getByRole('button', { name: 'Crear oportunidad' }).click();
    await expect(page.getByText(oppTitle)).toBeVisible();

    // 3. Create Task & mark Completed
    await page.getByRole('link', { name: 'Mis tareas' }).click();
    await expect(page).toHaveURL(/\/employee\/tasks$/);
    await page.getByRole('button', { name: 'Nueva tarea' }).click();
    const taskDialog = page.getByRole('dialog');
    await taskDialog.getByLabel(/^Título/).fill(taskTitle);
    await taskDialog.getByRole('button', { name: 'Crear tarea' }).click();

    const taskRow = page.locator('tr', { hasText: taskTitle });
    await expect(taskRow).toBeVisible();
    await taskRow.getByRole('button', { name: 'Completar' }).click();
    await expect(taskRow.getByText('Completada')).toBeVisible();

    // 4. Register 1 internal activity + 1 client-visible activity
    await page.getByRole('link', { name: 'Actividades' }).click();
    await expect(page).toHaveURL(/\/employee\/activities$/);

    await page.getByRole('button', { name: 'Registrar actividad' }).click();
    let actDialog = page.getByRole('dialog');
    await actDialog.getByLabel(/^Cliente/).selectOption({ label: 'Andes Tech S.A.S.' });
    await actDialog.getByLabel(/^Asunto/).fill(internalSubject);
    await actDialog.getByRole('button', { name: 'Guardar actividad' }).click();
    await expect(page.getByText(internalSubject)).toBeVisible();

    await page.getByRole('button', { name: 'Registrar actividad' }).click();
    actDialog = page.getByRole('dialog');
    await actDialog.getByLabel(/^Cliente/).selectOption({ label: 'Andes Tech S.A.S.' });
    await actDialog.getByLabel(/^Asunto/).fill(visibleSubject);
    await actDialog.getByLabel('Visible para el cliente en su portal').check();
    await actDialog.getByRole('button', { name: 'Guardar actividad' }).click();
    await expect(page.getByText(visibleSubject)).toBeVisible();

    await page.getByRole('button', { name: 'Cerrar sesión' }).click();
    await expect(page).toHaveURL(/\/login$/);

    // 5. Login as CLIENT -> verifies visible activity is shown & internal note is strictly hidden
    await page.getByLabel('Correo electrónico').fill('cliente@crm.local');
    await page.getByLabel('Contraseña').fill('Cliente1234!');
    await page.getByRole('button', { name: 'Entrar al sistema' }).click();
    await expect(page).toHaveURL(/\/client$/);

    await page.getByRole('link', { name: 'Historial de actividades' }).click();
    await expect(page).toHaveURL(/\/client\/activities$/);
    await expect(page.getByText(visibleSubject)).toBeVisible();
    await expect(page.getByText(internalSubject)).toHaveCount(0);
  });
});

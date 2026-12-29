import { expect } from '@playwright/test';

export async function chooseOption(scope, name, label) {
  const field = scope.getByRole('combobox', { name, exact: true });
  await field.click();
  await scope
    .getByRole('listbox', { name, exact: true })
    .getByRole('option', { name: label, exact: true })
    .click();
  await expect(field).toHaveText(label);
}

import { expect, test, type Page } from '@playwright/test';
import { startPluginTestCockpit, type PluginTestCockpit } from '@hearsay-tools/squawk/plugin/test';

let cockpit: PluginTestCockpit;
test.beforeAll(async () => {
  test.setTimeout(180_000);
  cockpit = await startPluginTestCockpit();
});
test.afterAll(async () => { await cockpit?.close(); });

/** Opens the page as a user does: from the Ground menu of the bar, or from the sidebar of an older Squawk. */
async function openNotes(page: Page) {
  const ground = page.getByRole('button', { name: 'Ground', exact: true });
  const sidebarLink = page.getByRole('link', { name: 'Notes', exact: true });
  await expect(ground.or(sidebarLink)).toBeVisible();
  if (await sidebarLink.isVisible()) return sidebarLink.click();
  await ground.click();
  await page.getByRole('menuitem', { name: 'Notes', exact: true }).click();
}

test('a user opens the page of the installed plugin and adds a note', async ({ page }) => {
  await page.goto(`${cockpit.origin}/p/${cockpit.project}`);
  await openNotes(page);
  await expect(page.getByText('No notes yet.')).toBeVisible();

  await page.getByLabel('New note').fill('Update the docs');
  await page.getByRole('button', { name: 'Add note' }).click();
  const notes = page.getByRole('list', { name: 'Notes' }).getByRole('listitem');
  await expect(notes).toHaveText(['Update the docs']);

  await page.reload();
  await expect(notes).toHaveText(['Update the docs']);
});

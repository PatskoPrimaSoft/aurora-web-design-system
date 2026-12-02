import { test as base } from '@playwright/test';
import { assertConsumers, checkAngular } from '../../tools/check-angular.mjs';

const phaseTimeout = 15 * 60_000;

const test = base.extend({
  // Offline installs and AOT builds have their own budget, independent of browser interactions.
  installedConsumers: [async ({}, use) => {
    const consumers = await checkAngular();
    try {
      await use(consumers);
    } finally {
      await consumers.close();
    }
  }, { timeout: phaseTimeout }],
});

test('installed Angular consumers preserve base, charts and legacy contracts', async ({ installedConsumers, page }) => {
  test.setTimeout(phaseTimeout);
  await assertConsumers(page, installedConsumers);
});

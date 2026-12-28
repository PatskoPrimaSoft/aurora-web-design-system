import assert from 'node:assert/strict';
import { createSiteFixture } from './fixture.mjs';
import { planSiteChecks } from './plan.mjs';

const args = process.argv.slice(2);
const { tasks, workers } = planSiteChecks(args.filter((arg) => arg !== '--list'));
if (args.includes('--list')) {
  console.log(tasks.map((task) => task.name).join('\n'));
} else {
  const fixture = await createSiteFixture();
  const total = tasks.length;
  const started = performance.now();
  const seconds = (start) => ((performance.now() - start) / 1000).toFixed(1) + 's';
  async function worker() {
    while (tasks.length) {
      const index = total - tasks.length + 1;
      const task = tasks.shift();
      const label = `documentation-site: [${index}/${total}] ${task.name}`;
      console.log(label);
      const start = performance.now();
      const session = await fixture.openSession();
      try {
        await task.run(session);
        assert.deepEqual(session.errors, []);
        console.log(`${label} passed in ${seconds(start)}`);
      } catch (error) {
        console.error(`${label} failed after ${seconds(start)} at ${session.page.url()}`);
        throw error;
      } finally {
        await session.close();
      }
    }
  }
  try {
    await Promise.all(Array.from({ length: workers }, worker));
    console.log(`documentation-site: ${total} checks passed in ${seconds(started)}`);
  } finally {
    await fixture.close();
  }
}

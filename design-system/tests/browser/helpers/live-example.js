// Keep component assertions inside the demo, apart from link and code controls.
export function exampleDemo(frame,title){
  return frame.getByRole('region',{name:title,exact:true}).locator('[data-ds-example-demo]');
}

// pauseAt needs a future instant on the running browser clock, even on a busy runner.
export async function pauseExampleClock(page) {
  const future = await page.evaluate(() => Date.now() + 60 * 60 * 1000);
  await page.clock.pauseAt(new Date(future));
}

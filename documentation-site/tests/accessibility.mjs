import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';

// Wait only for transitions in the affected controls. Spinners and other animations may loop.
export async function waitForCssTransitions(scope) {
  const hasTransitions = (element) =>
    element
      .getAnimations({ subtree: true })
      .some((animation) => animation instanceof CSSTransition);
  await expect.poll(() => scope.evaluate(hasTransitions)).toBe(false);
}

export async function pageViolations(page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }));
}

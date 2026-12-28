import { articles } from './fixtures/articles.mjs';
import { checkArticles } from './articles.mjs';
import { checkTokens } from './tokens.mjs';
import { checkPages, checkShell } from './shell.mjs';
import { checkDocuments, checkGuides } from './guides.mjs';
import {
  checkAccordionPage,
  checkIconPage,
  checkButtonPage,
  checkFabPage,
  checkFormFieldPage,
  checkTabsPage,
  checkLabelPages,
  checkBannerPage,
  checkCalendarPage,
  checkCardPage,
  checkCheckboxPage,
  checkFilePickerPage,
  checkSkeletonPage,
  checkSpinnerPage,
  checkStepperPage,
  checkToastPage,
  checkTimepickerPage,
  checkTreePage,
  checkTooltipPage,
} from './components.mjs';

const checks = {
  pages: checkPages,
  articles: checkArticles,
  tokens: checkTokens,
  shell: checkShell,
  guides: checkGuides,
  documents: checkDocuments,
  accordion: checkAccordionPage,
  icon: checkIconPage,
  button: checkButtonPage,
  fab: checkFabPage,
  'form-field': checkFormFieldPage,
  tabs: checkTabsPage,
  labels: checkLabelPages,
  banner: checkBannerPage,
  calendar: checkCalendarPage,
  'file-picker': checkFilePickerPage,
  timepicker: checkTimepickerPage,
  tree: checkTreePage,
  card: checkCardPage,
  checkbox: checkCheckboxPage,
  skeleton: checkSkeletonPage,
  spinner: checkSpinnerPage,
  stepper: checkStepperPage,
  toast: checkToastPage,
  tooltip: checkTooltipPage,
};
// Keep "components" as the original shortcut, with individual scenarios available by name.
const componentChecks = [
  'icon',
  'button',
  'fab',
  'checkbox',
  'spinner',
  'form-field',
  'tabs',
  'labels',
];

export function planSiteChecks(args) {
  const pageFlag = args.find((arg) => arg.startsWith('--pages='));
  const workerFlag = args.find((arg) => arg.startsWith('--workers='));
  const workers = workerFlag?.slice('--workers='.length) ?? '1';
  if (!['1', '2'].includes(workers)) throw new Error('--workers must be 1 or 2');
  const requested = args.filter((arg) => arg !== pageFlag && arg !== workerFlag);
  const names = requested.length ? requested : Object.keys(checks);
  const pages =
    pageFlag?.slice('--pages='.length).split(',').filter(Boolean) ?? Object.keys(articles);
  if (!pages.length) throw new Error('--pages requires at least one article slug');
  if (pageFlag && !names.includes('articles'))
    throw new Error('--pages applies to the articles group');
  const tasks = [];
  const selected = names.flatMap((name) => {
    if (name === 'components') return componentChecks;
    if (name === 'articles') return pages.map((slug) => 'articles/' + slug);
    return name;
  });
  for (const name of new Set(selected)) {
    if (name.startsWith('articles/')) {
      const slug = name.slice('articles/'.length);
      if (!Object.hasOwn(articles, slug)) throw new Error('Unknown article: ' + slug);
      tasks.push({ name, run: (session) => checks.articles(session, [slug]) });
    } else {
      if (!Object.hasOwn(checks, name)) throw new Error('Unknown site test group: ' + name);
      tasks.push({ name, run: checks[name] });
    }
  }
  return { tasks, workers: Math.min(Number(workers), tasks.length) };
}

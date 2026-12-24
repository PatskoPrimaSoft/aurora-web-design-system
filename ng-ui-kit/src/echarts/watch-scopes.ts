import { AURORA_ATTR } from '../aurora-tokens';

/**
 * Сообщает о смене бренда, оформления или плотности на графике и его предках.
 * В обработчике заново вызовите auroraChartChrome и обновите график через setOption.
 * При уничтожении графика вызовите возвращённую функцию отписки.
 */
export function auroraWatchScopes(host: HTMLElement, onChange: () => void): () => void {
  const attrs = Object.values(AURORA_ATTR);
  const obs = new MutationObserver(() => onChange());
  for (let node: HTMLElement | null = host; node; node = node.parentElement) {
    obs.observe(node, { attributes: true, attributeFilter: attrs });
  }
  const root = host.ownerDocument.documentElement;
  if (root && !root.contains(host)) obs.observe(root, { attributes: true, attributeFilter: attrs });
  return () => obs.disconnect();
}

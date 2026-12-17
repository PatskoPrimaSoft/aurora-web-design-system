/** Numeric bindings and plain numeric attributes are pixels. Keep CSS units such as %. */
export function skeletonLength(value: number | string): string {
  const length = String(value).trim();
  return /^\d+(?:\.\d+)?$/.test(length) ? length + 'px' : length;
}

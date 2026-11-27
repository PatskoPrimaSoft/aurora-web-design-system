/** Вариант выбора: уникальный id и подпись строки; остальное — для своей разметки. */
export interface DsSelectOption<T = string> {
  id: T;
  label: string;
  disabled?: boolean;
}

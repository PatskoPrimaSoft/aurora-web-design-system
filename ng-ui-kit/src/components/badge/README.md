# Badge

`DsBadgeComponent` показывает короткий текст, число или проецируемую иконку с подписью.
Добавьте компонент в standalone `imports` из `@primasoftllc/design-system/angular`.

```html
<ds-badge tone="success">Согласовано</ds-badge>
<ds-badge backgroundColor="#394985">Северная команда</ds-badge>
Входящие <sup><ds-badge size="sm">{{ unread() }}</ds-badge></sup>
```

| Вход | Значения | По умолчанию |
| --- | --- | --- |
| `tone` | `DsBadgeTone` — neutral, info, success, warning, danger | neutral |
| `size` | `DsBadgeSize` — sm или md. Минимальная высота 20 и 24 px соответственно | md |
| `backgroundColor` | Непрозрачный HEX в формате #RGB или #RRGGBB | Токены тона |

При своём фоне компонент выбирает чёрный или белый текст по контрасту и делает рамку прозрачной.
Пустой или некорректный HEX возвращает текущее оформление `tone`. Смысл статуса передаёт подпись.

В строке метка располагается на месте проекции. Для счётчика поверх кнопки оберните кнопку
и метку в контейнер с `position: relative` и привяжите метку к углу через `position: absolute`.
Пример с доступным именем кнопки и счётчиком есть на `/components/badge#counters`.

В основе оформления — [токены меток дизайн-системы](../../../../design-system/components/DsLozenge/API.md).

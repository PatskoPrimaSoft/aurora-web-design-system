// Expected output of the original calculator. Each row holds the colour followed by
// [explanation, passed] pairs. A null result marks an informational note.
export const palettes = [
  {
    brand: '#2b5f9e',
    accent: '#efd63c',
    rows: {
      brand: [
        '#2b5f9e',
        ['белая подпись 6.5:1', true],
        ['к фону 6.1:1', true],
        ['исходник подошёл как есть', null],
      ],
      bsub: [
        '#edf2f8',
        ['отделима от поверхности 1.13:1', true],
        ['текст на подложке 5.8:1', true],
        ['заливка 8% в поверхности', null],
      ],
      bbor: [
        '#c2d1e5',
        ['отличима от --ds-border 1.23:1', true],
        ['оттенок сохранён 256°', true],
        ['заливка 28% в поверхности', null],
      ],
      btxt: ['#2b5f9e', ['к --ds-bg 6.1:1', true], ['равен заливке — берём её', null]],
      acc: ['#efd63c', ['подпись тёмная 10.6:1', true]],
      aon: ['#2a2400', ['белое не проходит — тёмное', null]],
      asub: [
        '#fcf9e4',
        ['отделима от поверхности 1.06:1', true],
        ['текст на подложке 6.1:1', true],
        ['акцент 17% в поверхности — бледный исходник', null],
      ],
      amark: ['#a38f00', ['фигура к фону 3.0:1', true], ['акцент светлее порога, затемнён', null]],
      amon: ['#2a2400', ['цифра на метке 4.8:1', true]],
      dbrand: [
        '#689ee2',
        ['тёмная подпись 6.6:1', true],
        ['к фону 6.4:1', true],
        ['L 0.69 против 0.48 в light', null],
      ],
      dbsub: ['rgba(104,158,226,0.14)', ['полупрозрачная подложка', null]],
      dbbor: ['rgba(104,158,226,0.34)', ['полупрозрачная граница', null]],
      dbtxt: ['#a6c7f1', ['к --ds-surface 10.1:1', true], ['отделим от заливки 1.59:1', true]],
      dacc: ['#efd63c', ['фигура к фону 12.1:1', true], ['исходник подошёл как есть', null]],
      daon: ['#251f00', ['подпись на акценте 11.3:1', true]],
    },
    css: `[data-ds-theme="CUSTOM"]{
--ds-brand:#2b5f9e;--ds-brand-subtle:#edf2f8;--ds-brand-border:#c2d1e5;--ds-brand-text:#2b5f9e;
--ds-accent:#efd63c;--ds-accent-on:#2a2400;--ds-accent-subtle:#fcf9e4;
--ds-accent-mark:#a38f00;--ds-accent-mark-on:#2a2400;
}
[data-ds-appearance="dark"][data-ds-theme="CUSTOM"],
[data-ds-appearance="dark"] [data-ds-theme="CUSTOM"]:not([data-ds-appearance="light"]){
--ds-brand:#689ee2;--ds-brand-subtle:rgba(104,158,226,0.14);--ds-brand-border:rgba(104,158,226,0.34);--ds-brand-text:#a6c7f1;
--ds-accent:#efd63c;--ds-accent-on:#251f00;--ds-accent-subtle:rgba(239,214,60,0.16);
--ds-accent-mark:var(--ds-accent);--ds-accent-mark-on:var(--ds-accent-on);
}`,
    summary: 'Контраст: показанные пары прошли проверку. Рекомендации по палитре: 0.',
  },
  {
    brand: '#ffffff',
    accent: '#c1291f',
    rows: {
      brand: [
        '#777676',
        ['белая подпись 4.5:1', true],
        ['к фону 4.2:1', true],
        ['исходник затемнён с #ffffff', null],
      ],
      bsub: [
        '#f3f3f3',
        ['отделима от поверхности 1.11:1', true],
        ['текст на подложке 4.4:1', false],
        ['заливка 8% в поверхности', null],
      ],
      bbor: [
        '#d6d5d5',
        ['отличима от --ds-border 1.16:1', true],
        ['оттенок сохранён 17°', true],
        ['заливка 29% в поверхности', null],
      ],
      btxt: ['#717171', ['к --ds-bg 4.6:1', true], ['заливка не прошла, затемнён', null]],
      acc: ['#c1291f', ['подпись белая 5.8:1', true]],
      aon: ['#ffffff', ['белое проходит', null]],
      asub: [
        '#fdefed',
        ['отделима от поверхности 1.12:1', true],
        ['текст на подложке 4.4:1', false],
        ['акцент 8% в поверхности', null],
      ],
      amark: ['#c1291f', ['фигура к фону 5.4:1', true], ['равен акценту', null]],
      amon: ['#ffffff', ['цифра на метке 5.8:1', true]],
      dbrand: [
        '#9b9b9b',
        ['тёмная подпись 6.6:1', true],
        ['к фону 6.3:1', true],
        ['L 0.69 против 0.57 в light', null],
      ],
      dbsub: ['rgba(155,155,155,0.14)', ['полупрозрачная подложка', null]],
      dbbor: ['rgba(155,155,155,0.34)', ['полупрозрачная граница', null]],
      dbtxt: ['#c4c4c4', ['к --ds-surface 10.1:1', true], ['отделим от заливки 1.59:1', true]],
      dacc: ['#c1291f', ['фигура к фону 3.0:1', true], ['исходник подошёл как есть', null]],
      daon: ['#37120e', ['подпись на акценте 2.9:1', false]],
    },
    css: `[data-ds-theme="CUSTOM"]{
--ds-brand:#777676;--ds-brand-subtle:#f3f3f3;--ds-brand-border:#d6d5d5;--ds-brand-text:#717171;
--ds-accent:#c1291f;--ds-accent-on:#ffffff;--ds-accent-subtle:#fdefed;
--ds-accent-mark:#c1291f;--ds-accent-mark-on:#ffffff;
}
[data-ds-appearance="dark"][data-ds-theme="CUSTOM"],
[data-ds-appearance="dark"] [data-ds-theme="CUSTOM"]:not([data-ds-appearance="light"]){
--ds-brand:#9b9b9b;--ds-brand-subtle:rgba(155,155,155,0.14);--ds-brand-border:rgba(155,155,155,0.34);--ds-brand-text:#c4c4c4;
--ds-accent:#c1291f;--ds-accent-on:#37120e;--ds-accent-subtle:rgba(193,41,31,0.16);
--ds-accent-mark:var(--ds-accent);--ds-accent-mark-on:var(--ds-accent-on);
}`,
    summary: 'Контраст: не пройдено проверок — 3. Рекомендации по палитре: 3.',
  },
  {
    brand: '#000000',
    accent: '#ffffff',
    rows: {
      brand: [
        '#000000',
        ['белая подпись 21.0:1', true],
        ['к фону 19.6:1', true],
        ['исходник подошёл как есть', null],
      ],
      bsub: [
        '#e4e4e4',
        ['отделима от поверхности 1.27:1', true],
        ['текст на подложке 16.5:1', true],
        ['заливка 8% в поверхности', null],
      ],
      bbor: [
        '#a4a4a4',
        ['отличима от --ds-border 1.98:1', true],
        ['оттенок сохранён 90°', false],
        ['заливка 28% в поверхности', null],
      ],
      btxt: ['#000000', ['к --ds-bg 19.6:1', true], ['равен заливке — берём её', null]],
      acc: ['#ffffff', ['подпись тёмная 15.5:1', true]],
      aon: ['#242424', ['белое не проходит — тёмное', null]],
      asub: [
        '#ffffff',
        ['отделима от поверхности 1.00:1', false],
        ['текст на подложке 21.0:1', true],
        ['акцент 60% в поверхности — бледный исходник', null],
      ],
      amark: ['#8f8f8f', ['фигура к фону 3.0:1', true], ['акцент светлее порога, затемнён', null]],
      amon: ['#242424', ['цифра на метке 4.8:1', true]],
      dbrand: [
        '#9b9b9b',
        ['тёмная подпись 6.6:1', true],
        ['к фону 6.3:1', true],
        ['L 0.69 против 0.00 в light', null],
      ],
      dbsub: ['rgba(155,155,155,0.14)', ['полупрозрачная подложка', null]],
      dbbor: ['rgba(155,155,155,0.34)', ['полупрозрачная граница', null]],
      dbtxt: ['#c4c4c4', ['к --ds-surface 10.1:1', true], ['отделим от заливки 1.59:1', true]],
      dacc: ['#ffffff', ['фигура к фону 17.6:1', true], ['исходник подошёл как есть', null]],
      daon: ['#1f1f1f', ['подпись на акценте 16.5:1', true]],
    },
    css: `[data-ds-theme="CUSTOM"]{
--ds-brand:#000000;--ds-brand-subtle:#e4e4e4;--ds-brand-border:#a4a4a4;--ds-brand-text:#000000;
--ds-accent:#ffffff;--ds-accent-on:#242424;--ds-accent-subtle:#ffffff;
--ds-accent-mark:#8f8f8f;--ds-accent-mark-on:#242424;
}
[data-ds-appearance="dark"][data-ds-theme="CUSTOM"],
[data-ds-appearance="dark"] [data-ds-theme="CUSTOM"]:not([data-ds-appearance="light"]){
--ds-brand:#9b9b9b;--ds-brand-subtle:rgba(155,155,155,0.14);--ds-brand-border:rgba(155,155,155,0.34);--ds-brand-text:#c4c4c4;
--ds-accent:#ffffff;--ds-accent-on:#1f1f1f;--ds-accent-subtle:rgba(255,255,255,0.16);
--ds-accent-mark:var(--ds-accent);--ds-accent-mark-on:var(--ds-accent-on);
}`,
    summary: 'Контраст: показанные пары прошли проверку. Рекомендации по палитре: 1.',
  },
  {
    brand: '#ff00ff',
    accent: '#00ff00',
    rows: {
      brand: [
        '#d100d2',
        ['белая подпись 4.5:1', true],
        ['к фону 4.2:1', true],
        ['исходник затемнён с #ff00ff', null],
      ],
      bsub: [
        '#fdf0fc',
        ['отделима от поверхности 1.10:1', true],
        ['текст на подложке 4.4:1', false],
        ['заливка 8% в поверхности', null],
      ],
      bbor: [
        '#f7c7f4',
        ['отличима от --ds-border 1.15:1', true],
        ['оттенок сохранён 328°', true],
        ['заливка 29% в поверхности', null],
      ],
      btxt: ['#c900ca', ['к --ds-bg 4.5:1', true], ['заливка не прошла, затемнён', null]],
      acc: ['#00ff00', ['подпись тёмная 11.1:1', true]],
      aon: ['#102b0f', ['белое не проходит — тёмное', null]],
      asub: [
        '#e6ffe4',
        ['отделима от поверхности 1.06:1', true],
        ['текст на подложке 4.6:1', true],
        ['акцент 18% в поверхности — бледный исходник', null],
      ],
      amark: ['#00a700', ['фигура к фону 3.0:1', true], ['акцент светлее порога, затемнён', null]],
      amon: ['#102b0f', ['цифра на метке 4.7:1', true]],
      dbrand: [
        '#f900f9',
        ['тёмная подпись 5.6:1', true],
        ['к фону 5.4:1', true],
        ['L 0.69 против 0.60 в light', null],
      ],
      dbsub: ['rgba(249,0,249,0.14)', ['полупрозрачная подложка', null]],
      dbbor: ['rgba(249,0,249,0.34)', ['полупрозрачная граница', null]],
      dbtxt: ['#ff98fc', ['к --ds-surface 9.4:1', true], ['отделим от заливки 1.74:1', true]],
      dacc: ['#00ff00', ['фигура к фону 12.9:1', true], ['исходник подошёл как есть', null]],
      daon: ['#0b260a', ['подпись на акценте 11.8:1', true]],
    },
    css: `[data-ds-theme="CUSTOM"]{
--ds-brand:#d100d2;--ds-brand-subtle:#fdf0fc;--ds-brand-border:#f7c7f4;--ds-brand-text:#c900ca;
--ds-accent:#00ff00;--ds-accent-on:#102b0f;--ds-accent-subtle:#e6ffe4;
--ds-accent-mark:#00a700;--ds-accent-mark-on:#102b0f;
}
[data-ds-appearance="dark"][data-ds-theme="CUSTOM"],
[data-ds-appearance="dark"] [data-ds-theme="CUSTOM"]:not([data-ds-appearance="light"]){
--ds-brand:#f900f9;--ds-brand-subtle:rgba(249,0,249,0.14);--ds-brand-border:rgba(249,0,249,0.34);--ds-brand-text:#ff98fc;
--ds-accent:#00ff00;--ds-accent-on:#0b260a;--ds-accent-subtle:rgba(0,255,0,0.16);
--ds-accent-mark:var(--ds-accent);--ds-accent-mark-on:var(--ds-accent-on);
}`,
    summary: 'Контраст: не пройдено проверок — 1. Рекомендации по палитре: 2.',
  },
  {
    brand: '#157a45',
    accent: '#157a45',
    rows: {
      brand: [
        '#157a45',
        ['белая подпись 5.4:1', true],
        ['к фону 5.0:1', true],
        ['исходник подошёл как есть', null],
      ],
      bsub: [
        '#edf4ef',
        ['отделима от поверхности 1.12:1', true],
        ['текст на подложке 4.8:1', true],
        ['заливка 8% в поверхности', null],
      ],
      bbor: [
        '#c2d9c8',
        ['отличима от --ds-border 1.18:1', true],
        ['оттенок сохранён 154°', true],
        ['заливка 28% в поверхности', null],
      ],
      btxt: ['#157a45', ['к --ds-bg 5.0:1', true], ['равен заливке — берём её', null]],
      acc: ['#157a45', ['подпись белая 5.4:1', true]],
      aon: ['#ffffff', ['белое проходит', null]],
      asub: [
        '#edf4ef',
        ['отделима от поверхности 1.12:1', true],
        ['текст на подложке 4.8:1', true],
        ['акцент 8% в поверхности', null],
      ],
      amark: ['#157a45', ['фигура к фону 5.0:1', true], ['равен акценту', null]],
      amon: ['#ffffff', ['цифра на метке 5.4:1', true]],
      dbrand: [
        '#57b178',
        ['тёмная подпись 7.0:1', true],
        ['к фону 6.7:1', true],
        ['L 0.69 против 0.51 в light', null],
      ],
      dbsub: ['rgba(87,177,120,0.14)', ['полупрозрачная подложка', null]],
      dbbor: ['rgba(87,177,120,0.34)', ['полупрозрачная граница', null]],
      dbtxt: ['#a0d3af', ['к --ds-surface 10.4:1', true], ['отделим от заливки 1.56:1', true]],
      dacc: ['#157a45', ['фигура к фону 3.3:1', true], ['исходник подошёл как есть', null]],
      daon: ['#002711', ['подпись на акценте 3.0:1', false]],
    },
    css: `[data-ds-theme="CUSTOM"]{
--ds-brand:#157a45;--ds-brand-subtle:#edf4ef;--ds-brand-border:#c2d9c8;--ds-brand-text:#157a45;
--ds-accent:#157a45;--ds-accent-on:#ffffff;--ds-accent-subtle:#edf4ef;
--ds-accent-mark:#157a45;--ds-accent-mark-on:#ffffff;
}
[data-ds-appearance="dark"][data-ds-theme="CUSTOM"],
[data-ds-appearance="dark"] [data-ds-theme="CUSTOM"]:not([data-ds-appearance="light"]){
--ds-brand:#57b178;--ds-brand-subtle:rgba(87,177,120,0.14);--ds-brand-border:rgba(87,177,120,0.34);--ds-brand-text:#a0d3af;
--ds-accent:#157a45;--ds-accent-on:#002711;--ds-accent-subtle:rgba(21,122,69,0.16);
--ds-accent-mark:var(--ds-accent);--ds-accent-mark-on:var(--ds-accent-on);
}`,
    summary: 'Контраст: не пройдено проверок — 2. Рекомендации по палитре: 2.',
  },
];

const encodingRepairs = {
  source: [
    ['class="eyebrow">????</p>', 'class="eyebrow">\u539f\u59cb\u8bc1\u636e</p>'],
    [' \uFFFD ', ' \u00b7 '],
  ],
  translation: [
    ['class="eyebrow">????</p>', 'class="eyebrow">\u7cbe\u51c6\u7ffb\u8bd1</p>'],
    ['class="meta">?????????????????</p>', 'class="meta">\u6570\u5b57\u3001\u65f6\u95f4\u4e0e\u4e13\u6709\u540d\u8bcd\u5df2\u6821\u9a8c</p>'],
  ],
  judgment: [
    ['class="eyebrow">????</p>', 'class="eyebrow">\u6211\u7684\u5224\u65ad</p>'],
    ['class="meta">???????????</p>', 'class="meta">\u4e8b\u5b9e\u4e0e\u89c2\u70b9\u5206\u5c42\u5448\u73b0</p>'],
  ],
  evidence: [
    ['class="eyebrow">???</p>', 'class="eyebrow">\u8bc1\u636e\u94fe</p>'],
    ['class="meta">???:', 'class="meta">\u539f\u4f5c\u8005\uff1a'],
    ['<br>????:', '<br>\u6293\u53d6\u65f6\u95f4\uff1a'],
  ],
};

export function repairTransportEncoding(kind, body) {
  return (encodingRepairs[kind] ?? []).reduce(
    (html, [broken, repaired]) => html.replace(broken, repaired),
    body,
  );
}

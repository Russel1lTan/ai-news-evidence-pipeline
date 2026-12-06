import { repairTransportEncoding } from './card-labels.mjs';

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function documentFor(kind, body) {
  body = repairTransportEncoding(kind, body);
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
*{box-sizing:border-box}body{margin:0;background:#071416;color:#f4f1e8;font-family:"Noto Sans SC","Microsoft YaHei",sans-serif}
.card{width:1080px;height:1440px;padding:88px;display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(150deg,#0d2928,#071416 62%);border:18px solid #153d39}
.eyebrow{color:#6fe6c1;font-size:32px;font-weight:700;letter-spacing:.08em}.person{font-size:48px;color:#b9c9c4}.headline{font-size:88px;line-height:1.08;margin:32px 0}.quote,.copy{font-size:54px;line-height:1.5;margin:32px 0}.meta{font-size:30px;color:#a9b8b3;line-height:1.6}.badge{display:inline-block;padding:14px 24px;border:2px solid #6fe6c1;border-radius:999px;color:#6fe6c1;font-size:28px}.source{overflow-wrap:anywhere;color:#b8d8ce}
</style>
</head>
<body><article class="card card--${kind}">${body}</article></body>
</html>`;
}

export function renderCards(draft) {
  const value = Object.fromEntries(
    Object.entries(draft).map(([key, entry]) => [key, escapeHtml(entry)]),
  );

  return [
    {
      kind: 'cover',
      html: documentFor(
        'cover',
        `<div><p class="eyebrow">AI PERSON INTEL</p><p class="person">${value.personName}</p><h1 class="headline">${value.headline}</h1></div><p class="meta">${value.publishedAt}</p>`,
      ),
    },
    {
      kind: 'source',
      html: documentFor(
        'source',
        `<div><span class="badge">${value.verificationStatus}</span><p class="eyebrow">????</p><blockquote class="quote">${value.originalText}</blockquote></div><p class="meta">${value.personName} ú ${value.publishedAt}</p>`,
      ),
    },
    {
      kind: 'translation',
      html: documentFor(
        'translation',
        `<div><p class="eyebrow">????</p><h2 class="headline">${value.translation}</h2></div><p class="meta">?????????????????</p>`,
      ),
    },
    {
      kind: 'judgment',
      html: documentFor(
        'judgment',
        `<div><p class="eyebrow">????</p><p class="copy">${value.judgment}</p></div><p class="meta">???????????</p>`,
      ),
    },
    {
      kind: 'evidence',
      html: documentFor(
        'evidence',
        `<div><span class="badge">${value.boundary}</span><p class="eyebrow">???</p><p class="copy">${value.verificationStatus}</p><p class="source">${value.sourceUrl}</p></div><p class="meta">???:${value.personName}<br>????:${value.publishedAt}</p>`,
      ),
    },
  ];
}

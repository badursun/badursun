// Run with Node.js from any directory. No npm dependencies.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const file = path => new URL(path, import.meta.url);
const projects = JSON.parse(readFileSync(file('projects.json'), 'utf8'));
const readme = file('../README.md');
const cards = new Map();

function escape(value) {
  if (typeof value !== 'string' || !value.trim() || /[\r\n]/.test(value)) {
    throw new Error('Each field must contain one non-empty line');
  }
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

// Estimate Arial widths for balanced line breaks without loading a font library.
function em(text) {
  let width = 0;
  for (const c of text) {
    if (" ilI.,:;'!|".includes(c)) width += 0.27;
    else if ('frt-/()'.includes(c)) width += 0.34;
    else if ('MWmw@%'.includes(c)) width += 0.84;
    else if (/[A-Z]/.test(c)) width += 0.69;
    else width += 0.55;
  }
  return width;
}

function wrap(text, fontSize) {
  const max = 328 / fontSize;
  const words = text.trim().split(/\s+/);
  if (words.some(word => em(word) > max)) throw new Error(`Word too wide in "${text}"`);
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? line + ' ' + word : word;
    if (em(next) <= max) line = next;
    else {
      lines.push(line);
      line = word;
    }
  }
  lines.push(line);
  // Avoid leaving one short word on the last line.
  for (let i = lines.length - 1; i > 0; i--) {
    const prev = lines[i - 1].split(' ');
    while (prev.length > 1) {
      const next = prev.at(-1) + ' ' + lines[i];
      const rest = prev.slice(0, -1).join(' ');
      if (em(next) > max || em(next) > em(rest) + 1) break;
      lines[i] = next;
      lines[i - 1] = rest;
      prev.pop();
    }
  }
  return lines;
}

function prepare({ id, name, description, url }) {
  if (typeof id !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || cards.has(id)) {
    throw new Error(`Invalid or duplicate project ID: ${id}`);
  }
  cards.set(id, null);
  if (new URL(url).protocol !== 'https:') throw new Error(`Use HTTPS for ${id}`);
  const title = escape(name);
  escape(description);
  const cover = readFileSync(file(`${id}.webp`)).toString('base64');
  return { id, name: title, url: escape(url), alt: escape(name + ' — ' + description),
    cover, titleSize: Math.min(24.5, Math.floor(306 / em(name))),
    normal: wrap(description, 15), compact: wrap(description, 18) };
}

function svg(item, lineCount) {
  const { id, name, cover, titleSize, normal, compact } = item;
  const height = 294 + (lineCount - 1) * 23;
  function caption(mode, lines, size, step, title) {
    const start = 240;
    return `    <g class="${mode}">
      <text y="${start}" fill="#75baff" font-size="${title}" font-weight="700">${name}</text>
      <g font-size="${size}">
${lines.map((line, i) => `        <text y="${start + 30 + i * step}">${escape(line)}</text>`).join('\n')}
      </g>
    </g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="366" height="${height + 6}" viewBox="-3 -3 366 ${height + 6}">
  <title>${item.alt}</title>
  <style>
    .compact { display: none }
    @media (max-width: 345px) {
      .normal { display: none }
      .compact { display: inline }
    }
  </style>
  <clipPath id="card-${id}"><rect width="360" height="${height}" rx="16"/></clipPath>
  <g clip-path="url(#card-${id})">
    <rect width="360" height="${height}" fill="#000"/>
    <image width="360" height="202.5" xlink:href="data:image/webp;base64,${cover}"/>
  </g>
  <g transform="translate(180 0)" fill="#d6dee7" text-anchor="middle" font-family="Arial, Liberation Sans, sans-serif">
${caption('normal', normal, 15, 20, Math.min(titleSize, 21))}
${caption('compact', compact, 18, 23, titleSize)}
  </g>
</svg>\n`;
}

function link({ id, alt, url }, columns) {
  const src = `gallery/cards/${id}.svg`;
  // The GitHub profile sidebar returns at 768px, narrowing the README again.
  const narrow = '(max-width: 619px), (min-width: 768px) and (max-width: 899px)';
  const medium = columns === 3
    ? `<source media="(max-width: 1151px)" width="49%" srcset="${src}">` : '';
  return `  <a href="${url}"><picture><source media="${narrow}" width="99%" srcset="${src}">${medium}<img src="${src}" width="${columns === 3 ? 32 : 49}%" alt="${alt}"></picture></a>`;
}

function gallery(entries, columns) {
  const items = entries.map(prepare);
  if (!items.length) return '';
  const lines = Math.max(...items.map(item => item.compact.length));
  for (const item of items) cards.set(item.id, svg(item, lines));
  return `<p align="center">\n${items.map(item => link(item, columns)).join('\n')}\n</p>`;
}

let text = readFileSync(readme, 'utf8');
for (const section of ['building', 'ventures', 'archives']) {
  const start = `<!-- gallery:${section} -->`;
  const end = `<!-- /gallery:${section} -->`;
  const left = text.indexOf(start);
  const right = text.indexOf(end);
  if (left < 0 || right < left || left !== text.lastIndexOf(start) || right !== text.lastIndexOf(end)) {
    throw new Error(`Check README markers for ${section}`);
  }
  const columns = section === 'ventures' ? 3 : 2;
  text = text.slice(0, left + start.length) + '\n' + gallery(projects[section], columns)
    + '\n' + text.slice(right);
}
mkdirSync(file('cards/'), { recursive: true });
for (const [id, body] of cards) writeFileSync(file(`cards/${id}.svg`), body);
writeFileSync(readme, text);

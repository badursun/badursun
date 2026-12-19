import { openSync } from 'fontkit';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const font = (name, weight) => openSync(require.resolve(
  `@fontsource/${name}/files/${name}-latin-${weight}-normal.woff2`));

export const fonts = {
  caveat: font('caveat', 500),
  'nothing-you-could-do': font('nothing-you-could-do', 400),
  title: font('manrope', 800),
  copy: font('manrope', 500),
  mono: font('ibm-plex-mono', 500)
};

export function escape(s) {
  if (typeof s !== 'string' || !s.trim()) throw new Error('Expected a non-empty string');
  return s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

const shape = (face, s) => fonts[face].layout(s);
export const width = (face, s, size) => shape(face, s).advanceWidth * size / fonts[face].unitsPerEm;
export const fit = (face, s, size, max) => Math.min(size, size * max / width(face, s, size));

export function wrap(face, s, size, max) {
  const lines = [];
  let line = '';
  for (const word of s.trim().split(/\s+/)) {
    if (width(face, word, size) > max) throw new Error(`Word too wide: ${word}`);
    const next = line ? line + ' ' + word : word;
    if (width(face, next, size) <= max) line = next;
    else { lines.push(line); line = word; }
  }
  if (line) lines.push(line);
  if (lines.length > 1) {
    const last = lines.length - 1;
    const prev = lines[last - 1].split(' ');
    while (prev.length > 1 && width(face, lines[last], size) < max * .46) {
      const next = prev.at(-1) + ' ' + lines[last];
      if (width(face, next, size) > max) break;
      lines[last] = next;
      prev.pop();
    }
    lines[last - 1] = prev.join(' ');
  }
  return lines;
}

// One copy of each used glyph per SVG. No external fonts or network requests.
export function page(w, label) {
  const defs = new Map();
  const body = [];
  const add = markup => body.push(markup);
  function text(face, s, size, x, y, color, align = 'left') {
    const run = shape(face, s);
    const scale = size / fonts[face].unitsPerEm;
    const origin = x - run.advanceWidth * scale * ({ left: 0, center: .5, right: 1 })[align];
    const letters = [];
    let pen = 0;
    run.glyphs.forEach((glyph, i) => {
      if (!glyph.id) throw new Error(`Missing glyph in ${face} for ${s}`);
      const id = 'g' + Object.keys(fonts).indexOf(face) + '-' + glyph.id;
      const pos = run.positions[i];
      if (glyph.path.commands.length) {
        if (!defs.has(id)) defs.set(id, `<path id="${id}" d="${glyph.path.toSVG()}"/>`);
        letters.push(`<use xlink:href="#${id}" x="${pen + pos.xOffset}" y="${pos.yOffset}"/>`);
      }
      pen += pos.xAdvance;
    });
    add(`<g transform="translate(${origin.toFixed(2)} ${y}) scale(${scale} ${-scale})" fill="${color}">${letters.join('')}</g>`);
  }
  const finish = (h, bg, radius = 16, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<title>${escape(label)}</title>
<defs>${[...defs.values()].join('\n')}</defs>
<rect width="${w}" height="${h}" rx="${radius}" fill="${bg}"/>${extra}
${body.join('\n')}
</svg>\n`;
  return { text, add, finish };
}

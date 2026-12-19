// From any directory: node path/to/gallery/build.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const file = path => new URL(path, import.meta.url);
const projects = JSON.parse(readFileSync(file('projects.json'), 'utf8'));
const readme = file('../README.md');
const seen = new Set();

function escape(value) {
  if (typeof value !== 'string' || !value.trim() || /[\r\n]/.test(value)) {
    throw new Error('Each field must contain one non-empty line');
  }
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

// GitHub strips <wbr>. Use optional breaks in narrow three-column cells.
function productText(value) {
  return escape(value)
    .replace(/([a-z])([A-Z])/g, '$1&#8203;$2')
    .replace(/\b([a-z]{5,})(structure|ment)\b/g, '$1&shy;$2');
}

function card({ id, name, description, url }, columns, single) {
  if (typeof id !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || seen.has(id)) {
    throw new Error(`Invalid or duplicate project ID: ${id}`);
  }
  seen.add(id);
  if (!existsSync(file(`${id}.webp`))) throw new Error(`Missing gallery/${id}.webp`);
  if (new URL(url).protocol !== 'https:') throw new Error(`Use HTTPS for ${id}`);

  const format = columns === 3 ? productText : escape;
  const size = single ? `colspan="${columns}"` : `width="${columns === 3 ? '33.33' : '50'}%"`;
  const imageWidth = single ? (columns === 3 ? 31 : 47) : 100;
  return `    <td ${size} align="center" valign="top">
      <a href="${escape(url)}">
        <img src="gallery/${id}.webp" width="${imageWidth}%" alt=""><br>
        <strong>${format(name)}</strong>
      </a><br>
      <sub>${format(description)}</sub>
    </td>`;
}

function table(entries, columns) {
  const rows = [];
  for (let i = 0; i < entries.length; i += columns) {
    const row = entries.slice(i, i + columns);
    const cells = row.map(entry => card(entry, columns, row.length === 1));
    if (row.length === 2 && columns === 3) cells.push('    <td></td>');
    rows.push(`  <tr>\n${cells.join('\n')}\n  </tr>`);
  }
  return `<table>\n${rows.join('\n')}\n</table>`;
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
  text = text.slice(0, left + start.length) + '\n' + table(projects[section], columns)
    + '\n' + text.slice(right);
}
writeFileSync(readme, text);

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

function card({ id, name, description, url }, single) {
  if (typeof id !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || seen.has(id)) {
    throw new Error(`Invalid or duplicate project ID: ${id}`);
  }
  seen.add(id);
  if (!existsSync(file(`${id}.webp`))) throw new Error(`Missing gallery/${id}.webp`);
  if (new URL(url).protocol !== 'https:') throw new Error(`Use HTTPS for ${id}`);

  return `    <td ${single ? 'colspan="2"' : 'width="50%"'} align="center" valign="top">
      <a href="${escape(url)}">
        <img src="gallery/${id}.webp" width="${single ? 47 : 100}%" alt=""><br>
        <strong>${escape(name)}</strong>
      </a><br>
      <sub>${escape(description)}</sub>
    </td>`;
}

function table(entries) {
  const rows = [];
  for (let i = 0; i < entries.length; i += 2) {
    const pair = entries.slice(i, i + 2);
    const cells = pair.map(entry => card(entry, pair.length === 1));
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
  text = text.slice(0, left + start.length) + '\n' + table(projects[section])
    + '\n' + text.slice(right);
}
writeFileSync(readme, text);

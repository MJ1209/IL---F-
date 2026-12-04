// Checks the built site in dist/: every internal link, image and script must
// point at a file that exists, and every page needs a title and a main heading.
// Run after `npm run build`:  npm test
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
if (!existsSync(dist)) {
  console.error('No dist/ folder. Run `npm run build` first.');
  process.exit(1);
}

const pages = [];
const walk = (dir) =>
  readdirSync(dir).forEach((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.html')) pages.push(p);
  });
walk(dist);

const resolve = (url) => {
  const path = decodeURI(url.split(/[?#]/)[0]);
  const file = join(dist, path);
  return [file, join(file, 'index.html')].some((f) => existsSync(f) && statSync(f).isFile());
};

const problems = [];
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const name = '/' + relative(dist, page);
  const urls = [
    ...html.matchAll(/\s(?:href|src)="([^"]+)"/g),
    ...[...html.matchAll(/\ssrcset="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((s) => [, s.trim().split(/\s+/)[0]])),
  ].map((m) => m[1]);
  for (const url of urls) {
    if (!url.startsWith('/') || url.startsWith('//')) continue;
    if (!resolve(url)) problems.push(`${name}: broken link ${url}`);
  }
  if (!/<title>[^<]+<\/title>/.test(html)) problems.push(`${name}: missing <title>`);
  if (!/<h1[\s>]/.test(html)) problems.push(`${name}: missing <h1>`);
  if (/href="#(?!main|intro)[\w-]/.test(html)) problems.push(`${name}: link to an in-page anchor left over from the one-page site`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} problem(s) in ${pages.length} pages.`);
  process.exit(1);
}
console.log(`All links and assets resolve in ${pages.length} pages.`);

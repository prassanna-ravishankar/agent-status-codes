// Adds what Cloudflare needs to dist: headers, the 404 page, /health and one
// redirect plus one rewrite per page directory.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('dist');
const directories = fs
  .readdirSync(root, { recursive: true })
  .filter((file) => path.basename(file) === 'index.html')
  .map((file) => path.dirname(file))
  .filter((directory) => directory !== '.')
  .sort();

const rules = ['/ /index.html 200', '/404.html /404 200'];
for (const directory of directories) {
  rules.push(`/${directory} /${directory}/ 301`, `/${directory}/ /${directory}/index.html 200`);
}

fs.writeFileSync(path.join(root, '_redirects'), `${rules.join('\n')}\n`);
fs.writeFileSync(path.join(root, 'health'), 'ok\n');
for (const file of ['_headers', '404.html']) fs.copyFileSync(path.join('deploy', file), path.join(root, file));

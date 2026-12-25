import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = path.join(root, 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');

const cssPath = path.join(root, 'styles.css');
const css = fs.readFileSync(cssPath, 'utf8');
html = html.replace('<link rel="stylesheet" href="styles.css">', `<style>\n${css}\n</style>`);
const themeCss = fs.readFileSync(path.join(root, 'theme-paper.css'), 'utf8');
html = html.replace('<link rel="stylesheet" href="theme-paper.css">', `<style>\n${themeCss}\n</style>`);

const scriptPattern = /<script src="(js\/[^"]+)"><\/script>/g;
const scripts = [];
html = html.replace(scriptPattern, (_, relative) => {
  const file = path.join(root, relative);
  const content = fs.readFileSync(file, 'utf8');
  scripts.push(relative);
  return `<script>\n${content}\n</script>`;
});

const outDir = path.join(root, 'dist');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'CMIES-demo.html'), html, 'utf8');
console.log(`Built dist/CMIES-demo.html (${scripts.length} scripts, ${(html.length / 1024).toFixed(1)} KB)`);

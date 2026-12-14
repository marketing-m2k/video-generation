// node scripts/new-project.mjs <slug> ["Video title"]   -> Tools and downloads/growxq-remotion/src/<slug>, Tools and downloads/growxq-remotion/public-<slug> (logos, sfx, footage/, vo/)
import fs from 'node:fs';
import path from 'node:path';
import { KIT, REPO } from './env.mjs';

const [slug, title] = process.argv.slice(2);
if (!slug || !/^[a-z0-9-]+$/.test(slug)) { console.log('usage: node scripts/new-project.mjs <slug-with-dashes> ["Video title"]'); process.exit(2); }
const dest = path.join(KIT, 'src', slug), pub = path.join(KIT, `public-${slug}`);
if (fs.existsSync(dest) || fs.existsSync(pub)) throw new Error(`${slug} already exists`);
fs.cpSync(path.join(KIT, 'src', '_template'), dest, { recursive: true });
for (const f of fs.readdirSync(dest)) {
  const p = path.join(dest, f);
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replaceAll('__SLUG__', slug));
}
if (title) {
  const c = JSON.parse(fs.readFileSync(path.join(dest, 'config.json'), 'utf8'));
  c.title = `GrowXQ - ${title}`;
  fs.writeFileSync(path.join(dest, 'config.json'), JSON.stringify(c, null, 2));
}
fs.mkdirSync(path.join(pub, 'footage'), { recursive: true });
fs.mkdirSync(path.join(pub, 'vo'), { recursive: true });
fs.writeFileSync(path.join(pub, 'footage', '.gitkeep'), '');
fs.cpSync(path.join(KIT, 'assets', 'sfx'), path.join(pub, 'sfx'), { recursive: true });
for (const f of ['growxq-logo-on-dark.svg', 'growxq-logo-on-light.svg', 'growxq-icon-on-dark.svg']) fs.copyFileSync(path.join(REPO, 'brand', 'logos', f), path.join(pub, f));
console.log(`Created Tools and downloads/growxq-remotion/src/${slug} and Tools and downloads/growxq-remotion/public-${slug}.
Next: write script.json, run  node scripts/make-vo.mjs ${slug} --dry  to check timing (no spend), then show the pre-go package and WAIT for GO.`);

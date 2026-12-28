// npm run share: makes share/Butter-Landing-3D.zip, the whole game in one file to send to people. It needs no internet.
import { cpSync, mkdirSync, rmSync, writeFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'),
  out = join(root, 'share'),
  name = 'Butter-Landing-3D';
rmSync(join(out, name), { recursive: true, force: true });
rmSync(join(out, name + '.zip'), { force: true });
mkdirSync(join(out, name), { recursive: true });
cpSync(join(root, 'dist/butter_landing_3d_v2.html'), join(out, name, name + '.html'));
writeFileSync(
  join(out, name, 'How to play.txt'),
  `BUTTER LANDING 3D

1. Unzip this folder.
2. Double-click ${name}.html. It opens in your web browser.
   Chrome or Edge on a computer works best. No internet or installing needed.

Or play it online: https://ashtonjmooney-eng.github.io/butter-landing-3d/

All keys are in Settings > Keys. Tab opens the weather wheel.
If it runs slowly: Settings > Quality > Low, and Water > OG Water.
`
);
execFileSync('zip', ['-r', '-q', '-X', name + '.zip', name], { cwd: out });
console.log('wrote share/' + name + '.zip', (statSync(join(out, name + '.zip')).size / 1e6).toFixed(2), 'MB');

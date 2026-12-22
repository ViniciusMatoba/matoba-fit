// Lançamento: npm run release -- "Título"   (--dry-run só verifica)
// Ordem: remoto em dia → testes → build → commit → push → GitHub Pages.
import { execSync, execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { APP_VERSION } from '../src/version.js';

const rodar = (cmd) => execSync(cmd, { stdio: 'inherit' });
const ler = (cmd) => execSync(cmd).toString().trim();
const parar = (motivo) => { console.error(`\n❌ ${motivo}`); process.exit(1); };

const args = process.argv.slice(2);
const titulo = args.find((a) => !a.startsWith('--'));
const ensaio = args.includes('--dry-run');
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));

if (pkg.version !== APP_VERSION) parar(`package.json (${pkg.version}) e src/version.js (${APP_VERSION}) estão diferentes.`);
rodar('git fetch origin main');
if (Number(ler('git rev-list --count HEAD..origin/main')) > 0) parar('O GitHub tem mudanças que não estão neste computador. Integre antes de lançar.');
if (ler('git log --format=%s').split('\n').some((s) => s.startsWith(`release: v${APP_VERSION} `) || s === `release: v${APP_VERSION}`)) {
  parar(`A versão ${APP_VERSION} já foi lançada. Suba a versão em src/version.js e no package.json.`);
}
rodar('npx vitest run');
rodar('npx vite build');
if (ensaio) {
  console.log(`\n✅ Pronto para lançar a v${APP_VERSION}. Nada foi enviado.`);
  process.exit(0);
}
rodar('git add -A');
const mensagem = `release: v${APP_VERSION}${titulo ? ` — ${titulo}` : ''}`;
execFileSync('git', ['commit', '--allow-empty', '-m', mensagem, '-m', 'Co-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>'], { stdio: 'inherit' });
rodar('git push origin main');
rodar('npx gh-pages -d dist');
console.log(`\n✅ v${APP_VERSION} publicada.`);

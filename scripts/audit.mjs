import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { gzipSync } from 'node:zlib';

const ROOT = process.cwd();
const DIST = join(ROOT, 'dist');
const SRC = join(ROOT, 'src');

const results = [];
const check = (group, label, ok, detail = '') => results.push({ group, label, ok: Boolean(ok), detail });

const walk = (dir, exts) =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return walk(full, exts);
    return exts.includes(extname(name)) ? [full] : [];
  });

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('dist/index.html não encontrado. Rode "npm run build" antes da auditoria.');
  process.exit(1);
}

const pages = walk(DIST, ['.html']);
const srcFiles = walk(SRC, ['.astro', '.ts', '.js', '.mjs', '.css']);
const distJs = walk(DIST, ['.js']);

for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const name = page.replace(DIST, '') || '/index.html';
  const G = (item) => `${item} ${name}`;

  const tags = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
  const inlineExec = tags.filter(([, attrs, body]) => !/\bsrc=/.test(attrs) && !/application\/ld\+json/.test(attrs) && body.trim());
  check(G('10'), 'Zero <script> inline executável', inlineExec.length === 0, `${inlineExec.length} encontrado(s)`);

  const external = tags.filter(([, attrs]) => /\bsrc=["']https?:/.test(attrs));
  const noSri = external.filter(([, attrs]) => !/integrity=["']sha384-/.test(attrs) || !/crossorigin=/.test(attrs));
  check(G('10'), 'SRI sha384 + crossorigin em scripts externos', noSri.length === 0, `${external.length} externo(s), ${noSri.length} sem SRI`);

  const blank = [...html.matchAll(/<a\b[^>]*target=["']_blank["'][^>]*>/g)].map((m) => m[0]);
  const badRel = blank.filter((a) => !/rel=["'][^"']*noopener[^"']*noreferrer|rel=["'][^"']*noreferrer[^"']*noopener/.test(a));
  check(G('10'), 'target="_blank" com rel="noopener noreferrer"', badRel.length === 0, `${blank.length} link(s), ${badRel.length} inválido(s)`);

  const footerEnd = html.indexOf('</footer>');
  const afterFooter = footerEnd >= 0 ? html.slice(footerEnd + 9).trimStart() : '';
  check(G('10'), 'Assinatura .vl-tech-credit-bar logo após </footer>', /^<div class="vl-tech-credit-bar"/.test(afterFooter));
  check(G('10'), 'Assinatura com aria-label e rel corretos', /aria-label="Created by VL Tech"[\s\S]{0,200}rel="noopener noreferrer"|rel="noopener noreferrer"[\s\S]{0,200}aria-label="Created by VL Tech"/.test(afterFooter.slice(0, 600)));

  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] ?? '';
  check(G('04'), '<title> entre 15 e 65 caracteres', title.length >= 15 && title.length <= 65, `${title.length} caracteres`);
  check(G('04'), 'meta description entre 70 e 160 caracteres', desc.length >= 70 && desc.length <= 160, `${desc.length} caracteres`);
  check(G('04'), 'canonical absoluto em https', /^https:\/\//.test(canonical), canonical);

  for (const prop of ['og:title', 'og:description', 'og:image', 'og:url', 'og:type']) {
    check(G('05'), `Open Graph ${prop}`, new RegExp(`property="${prop}" content="[^"]+"`).test(html));
  }
  check(G('05'), 'og:image absoluta', /property="og:image" content="https:\/\//.test(html));
  check(G('05'), 'Twitter summary_large_image', /name="twitter:card" content="summary_large_image"/.test(html));
  const ogPath = html.match(/property="og:image" content="https?:\/\/[^/]+(\/[^"]+)"/)?.[1];
  check(G('05'), 'Arquivo da og:image existe em dist/', ogPath && existsSync(join(DIST, ogPath)), ogPath ?? '');

  const ld = tags.filter(([, attrs]) => /application\/ld\+json/.test(attrs));
  let ldOk = ld.length > 0;
  let ldTypes = [];
  for (const [, , body] of ld) {
    try {
      const data = JSON.parse(body);
      const nodes = data['@graph'] ?? [data];
      ldTypes.push(...nodes.map((n) => n['@type']));
    } catch {
      ldOk = false;
    }
  }
  check(G('06'), 'JSON-LD válido', ldOk, ldTypes.join(', '));
  check(G('06'), 'JSON-LD sem endereço, telefone ou avaliações inventados', !/"(telephone|address|aggregateRating|review)"/.test(ld.map((m) => m[2]).join('')));

  const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  const noDims = imgs.filter((i) => !/\swidth=/.test(i) || !/\sheight=/.test(i));
  const noAlt = imgs.filter((i) => !/\salt=/.test(i));
  const noLoading = imgs.filter((i) => !/\sloading=/.test(i) && !/fetchpriority="high"/.test(i));
  const notModern = imgs.filter((i) => /src="[^"]+\.(jpe?g|png)"/i.test(i));
  check(G('02'), '<img> com loading="lazy" ou fetchpriority="high"', noLoading.length === 0, `${imgs.length} imagem(ns)`);
  check(G('02'), '<img> em WebP/AVIF/SVG', notModern.length === 0, `${notModern.length} em JPG/PNG`);
  check(G('03'), '<img> com width e height', noDims.length === 0, `${noDims.length} sem dimensões`);
  check(G('09'), '<img> com alt', noAlt.length === 0, `${noAlt.length} sem alt`);

  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
  check(G('09'), 'Zero IDs duplicados', dup.length === 0, dup.join(', '));
  const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
  const broken = [...new Set(anchors.filter((a) => !ids.includes(a)))];
  check(G('09'), 'Âncoras internas apontam para IDs existentes', broken.length === 0, broken.join(', '));
  check(G('09'), '<html lang> definido', /<html[^>]*\slang="[^"]+"/.test(html));
  const controls = [...html.matchAll(/<(a|button)\b([^>]*)>([\s\S]*?)<\/\1>/g)];
  const iconNoLabel = controls.filter(([, , attrs, inner]) => {
    const text = inner.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '').trim();
    return !text && !/aria-label(ledby)?=/.test(attrs);
  });
  check(G('09'), 'Links/botões sem texto têm aria-label', iconNoLabel.length === 0, `${controls.length} controle(s), ${iconNoLabel.length} sem rótulo`);
}

const srcText = srcFiles.map((f) => [f.replace(ROOT, ''), readFileSync(f, 'utf8')]);
const grepSrc = (re) => srcText.filter(([, t]) => re.test(t)).map(([f]) => f);
check('08', 'Zero console.* no código-fonte', grepSrc(/console\.(log|debug|info|warn|error)/).length === 0, grepSrc(/console\./).join(', '));
const PLACEHOLDER = /lorem ipsum|(?<!\p{L})(TODO|FIXME|XXX)(?!\p{L})|5511999999999|example\.com|seu-dominio/u;
check('08', 'Zero Lorem ipsum / TODO / placeholder', grepSrc(PLACEHOLDER).length === 0, grepSrc(PLACEHOLDER).join(', '));
check('08', 'Zero comentários no código-fonte', grepSrc(/\/\*[\s\S]*?\*\/|^\s*\/\/|<!--/m).length === 0, grepSrc(/\/\*[\s\S]*?\*\/|^\s*\/\/|<!--/m).join(', '));
check('10', 'Zero innerHTML / outerHTML / document.write', grepSrc(/\.(inner|outer)HTML\s*=|document\.write\(/).length === 0);
check('01', 'Rastreamento só após 1ª interação (sem gtag/fbq/clarity no load)', !pages.some((p) => /googletagmanager|gtag\(|fbq\(|connect\.facebook\.net|clarity\.ms/.test(readFileSync(p, 'utf8'))));
const pixelsFile = srcText.find(([f]) => /pixels\.ts$/.test(f));
check('01', 'Loader de pixels escuta pointerdown/keydown/scroll/touchstart', pixelsFile && ['pointerdown', 'keydown', 'scroll', 'touchstart'].every((e) => pixelsFile[1].includes(e)));

const cssText = srcText.filter(([f]) => f.endsWith('.css')).map(([, t]) => t).join('\n');
check('07', 'body { overflow-x: clip }', /body\s*\{[^}]*overflow-x:\s*clip/.test(cssText));
check('07', 'Nenhum overflow-x: hidden (quebra sticky)', !/overflow-x:\s*hidden/.test(cssText));
check('09', 'prefers-reduced-motion tratado', /prefers-reduced-motion:\s*reduce/.test(cssText));
check('03', 'font-display definido nas @font-face', !/@font-face\s*\{(?![^}]*font-display)[^}]*src:[^}]*url\(/.test(cssText));
const cssNoCredit = srcText
  .filter(([f]) => f.endsWith('.css') && !f.includes('vl-tech-credit-bar'))
  .map(([, t]) => t)
  .join('\n');
const keyframeBlocks = [...cssNoCredit.matchAll(/@keyframes[^{]+\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g)].map((m) => m[1]);
const animatedFilter =
  keyframeBlocks.some((b) => /filter\s*:/.test(b)) || /transition(-property)?:[^;]*\bfilter\b/.test(cssNoCredit);
check('09', 'Zero filter animado (fora da assinatura oficial)', !animatedFilter);

const jsText = distJs.map((f) => readFileSync(f, 'utf8')).join('\n');
const jsKb = distJs.reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0) / 1024;
check('09', 'JS total do build abaixo de 90 KB (gzip)', jsKb < 90, `${jsKb.toFixed(1)} KB gzip`);
check('10', 'Build sem innerHTML', !/\.innerHTML\s*=/.test(jsText));

const vercelPath = join(ROOT, 'vercel.json');
if (existsSync(vercelPath)) {
  const vercel = JSON.parse(readFileSync(vercelPath, 'utf8'));
  const headers = Object.fromEntries((vercel.headers ?? []).flatMap((h) => h.headers.map((x) => [x.key.toLowerCase(), x.value])));
  const csp = headers['content-security-policy'] ?? '';
  const scriptSrc = csp.match(/script-src([^;]*)/)?.[1] ?? '';
  check('10', 'CSP presente', Boolean(csp));
  check('10', "CSP script-src sem 'unsafe-inline'/'unsafe-eval'", scriptSrc && !/unsafe-(inline|eval)/.test(scriptSrc), scriptSrc.trim());
  check('10', "CSP com frame-ancestors 'none' e object-src 'none'", /frame-ancestors 'none'/.test(csp) && /object-src 'none'/.test(csp));
  check('10', 'HSTS', /max-age=\d{8,}/.test(headers['strict-transport-security'] ?? ''));
  check('10', 'X-Content-Type-Options: nosniff', headers['x-content-type-options'] === 'nosniff');
  check('10', 'X-Frame-Options: DENY', headers['x-frame-options'] === 'DENY');
  check('10', 'Referrer-Policy', Boolean(headers['referrer-policy']));
  check('10', 'Permissions-Policy', Boolean(headers['permissions-policy']));
} else {
  check('10', 'vercel.json presente', false);
}
const ignorePath = join(ROOT, '.vercelignore');
const ignore = existsSync(ignorePath) ? readFileSync(ignorePath, 'utf8') : '';
const sourcePaths = [
  ...walk(join(ROOT, 'src'), ['.astro', '.ts', '.js', '.mjs', '.css', '.json']),
  ...walk(join(ROOT, 'public'), ['.js', '.css', '.svg', '.png', '.webp', '.ico', '.woff2', '.mp4', '.txt', '.json']),
].map((f) => f.replace(ROOT, '').split('\\').join('/'));
const ignoreRules = ignore
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'));
const toRegex = (rule) => {
  const clean = rule.replace(/\/$/, '');
  const anchored = clean.startsWith('/') || clean.includes('/');
  const body = clean
    .replace(/^\//, '')
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '[^/]*');
  return new RegExp(`${anchored ? '^/' : '(^|/)'}${body}(/|$)`);
};
const swallowed = sourcePaths.filter((f) => ignoreRules.some((r) => toRegex(r).test(f)));
check('10', '.vercelignore não remove nada de src/ ou public/', swallowed.length === 0, swallowed.slice(0, 3).join(', '));
check('10', '.vercelignore protege arquivos internos', ['padrao-criacao', 'processo-criacao-local', '.agents', 'AGENTS.md'].every((x) => ignore.includes(x)));
check('10', 'Nenhum .env versionado em dist/', !walk(DIST, ['.env']).length);

const width = Math.max(...results.map((r) => r.label.length));
let currentGroup = '';
for (const r of results.sort((a, b) => a.group.localeCompare(b.group))) {
  const group = r.group.slice(0, 2);
  if (group !== currentGroup) {
    currentGroup = group;
    console.log(`\nItem ${group}`);
  }
  console.log(`  ${r.ok ? 'OK  ' : 'FALHA'} ${r.label.padEnd(width)} ${r.detail ? `· ${r.detail}` : ''}`);
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} verificações aprovadas.`);
process.exit(failed.length ? 1 : 0);

// HTTP smoke table. Usage: node scripts/smoke.mjs <baseUrl> [--vercel] [--production]
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// Mirrors SHEET_SLUGS in src/content/sheets/index.ts, the source of truth.
const SLUGS = [
  'be-fit-prg',
  'pulmonology',
  'movecleanmafia',
  'prusa-connect',
  'connect-farm',
  'connect-local',
  'pujdu',
  'elections',
  'live-sports',
];
const PREFIXES = ['', '/cs', '/ru'];
const NOT_FOUND = 'data-page="not-found"';

/**
 * Row: { path, status, location?, contains?, absent?, production? }.
 * `path` may be an absolute URL; `production` rows run only with --production.
 */
const ROWS = [
  ...PREFIXES.flatMap((p) => [
    { path: p || '/', status: 200, contains: `lang="${p.slice(1) || 'en'}"` },
    { path: `${p}/contact`, status: 200, contains: 'data-contact-status="idle"' },
  ]),
  ...PREFIXES.flatMap((p) => SLUGS.map((slug) => ({ path: `${p}/work/${slug}`, status: 200 }))),
  {
    path: '/cs/work/be-fit-prg',
    status: 200,
    contains: 'hreflang="x-default"',
  },
  { path: '/cs/work/be-fit-prg', status: 200, contains: 'application/ld+json' },
  { path: '/ru', status: 200, contains: 'lang="ru"' },
  { path: '/en', status: 308, location: '/' },
  { path: '/en/contact', status: 308, location: '/contact' },
  { path: '/en/work/be-fit-prg', status: 308, location: '/work/be-fit-prg' },
  { path: '/projects', status: 308, location: '/#work' },
  { path: '/experience', status: 308, location: '/#path' },
  { path: '/work', status: 308, location: '/' },
  { path: '/cs/work', status: 308, location: '/cs' },
  { path: '/ru/work', status: 308, location: '/ru' },
  { path: '/cs/', status: 308, location: '/cs' },
  { path: '/work/be-fit-prg/', status: 308, location: '/work/be-fit-prg' },
  ...[
    '/foo',
    '/uk',
    '/xx/work/be-fit-prg',
    '/work/nope',
    '/cs/work/nope',
    '/cs/nope',
    '/work/vvoloshyn-dev',
    '/ru/work/vvoloshyn-dev',
  ].map((path) => ({ path, status: 404, contains: NOT_FOUND })),
  // The address is SITE.email (src/content/site.ts).
  {
    path: '/contact',
    status: 200,
    contains: 'vyacheslav.voloshyn@gmail.com',
    production: true,
  },
  { path: '/en/contact/opengraph-image/og', status: 200 },
  { path: '/ru/opengraph-image/og', status: 200 },
  { path: '/cs/work/pulmonology/opengraph-image/og', status: 200 },
  { path: '/favicon.ico', status: 200 },
  {
    path: '/sitemap.xml',
    status: 200,
    contains: '<loc>https://vvoloshyn.dev/ru/work/live-sports</loc>',
  },
  { path: '/robots.txt', status: 200, contains: 'OAI-SearchBot' },
  { path: '/robots.txt', status: 200, contains: 'GPTBot' },
  { path: '/profile.jpg', status: 200 },
  {
    path: 'https://www.vvoloshyn.dev/',
    status: 308,
    location: 'https://vvoloshyn.dev/',
    production: true,
  },
];

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const base = args.find((a) => !a.startsWith('--'));
if (!base) {
  console.error('usage: node scripts/smoke.mjs <baseUrl> [--vercel] [--production]');
  process.exit(2);
}

async function direct(url) {
  const response = await fetch(url, { redirect: 'manual' });
  return {
    status: response.status,
    location: response.headers.get('location'),
    body: await response.text(),
  };
}

// `vercel curl` answers protected previews; -i puts the headers in front of the body.
function viaVercel(url) {
  const { pathname, search } = new URL(url);
  const result = spawnSync(
    'vercel',
    ['curl', pathname + search, '--deployment', base, '--', '-s', '-i'],
    // `--cwd` placed in the argument list reaches curl, not the Vercel CLI.
    { cwd: ROOT, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }
  );
  if (result.status !== 0) throw new Error(result.stderr || `vercel curl exited ${result.status}`);
  const split = result.stdout.search(/\r?\n\r?\n/);
  const head = result.stdout.slice(0, split);
  const body = result.stdout.slice(split).replace(/^\r?\n\r?\n/, '');
  const status = Number(head.match(/^HTTP\/\S+ (\d+)/)?.[1]);
  const location = head.match(/^location:\s*(.*?)\r?$/im)?.[1] ?? null;
  return { status, location, body };
}

async function check(row) {
  const target = new URL(row.path, base).href;
  const external = /^https?:/.test(row.path);
  const res = flags.has('--vercel') && !external ? viaVercel(target) : await direct(target);
  const body = res.body.toLowerCase();
  const problems = [];
  if (res.status !== row.status) problems.push(`status ${res.status}, want ${row.status}`);
  if (row.location !== undefined) {
    const got = res.location ? new URL(res.location, target).href : null;
    if (got !== new URL(row.location, target).href) {
      problems.push(`location ${res.location}, want ${row.location}`);
    }
  }
  if (row.contains !== undefined && !body.includes(row.contains.toLowerCase())) {
    problems.push(`body lacks ${row.contains}`);
  }
  if (row.absent !== undefined && body.includes(row.absent.toLowerCase())) {
    problems.push(`body has ${row.absent}`);
  }
  return problems;
}

let failed = 0;
for (const row of ROWS) {
  if (row.production && !flags.has('--production')) continue;
  let problems;
  try {
    problems = await check(row);
  } catch (error) {
    problems = [String(error.message ?? error)];
  }
  if (problems.length > 0) failed += 1;
  console.log(
    `${problems.length > 0 ? 'FAIL' : 'PASS'} ${row.path}${problems.length ? `  ${problems.join('; ')}` : ''}`
  );
}
process.exit(failed > 0 ? 1 : 0);

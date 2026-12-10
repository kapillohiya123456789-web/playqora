/**
 * CSP hash check (no dependencies). Run after `ng build`:
 *
 *   node scripts/csp-check.mjs
 *
 * Angular SSR writes a few inline scripts (and one inline onload handler) into
 * every page. The Content-Security-Policy allows them by their sha256 hashes.
 * This script recomputes those hashes from the built HTML and checks that
 *
 *   1. netlify.toml and src/app/app.routes.server.ts carry the identical policy,
 *   2. the policy's script-src lists exactly the hashes the built pages need,
 *   3. the other security headers (X-Frame-Options etc.) in netlify.toml have the
 *      same values in SERVER_RENDERED_HEADERS, which the SSR function uses.
 *
 * It prints "CSP hashes OK" and exits 0, or prints the corrected header and
 * exits 1 so a stale policy stops the build instead of being deployed.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const DIST = join(ROOT, 'dist', 'playqora', 'browser');
const HEADER = 'Content-Security-Policy-Report-Only';
const NETLIFY_TOML = join(ROOT, 'netlify.toml');
const SERVER_ROUTES = join(ROOT, 'src', 'app', 'app.routes.server.ts');

const sha256 = (text) => `'sha256-${createHash('sha256').update(text, 'utf8').digest('base64')}'`;

function htmlFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...htmlFiles(full));
    else if (name.endsWith('.html')) out.push(full);
  }
  return out;
}

/** Hashes of every inline script body and inline event-handler attribute in one HTML file. */
function inlineHashes(html) {
  const scripts = new Map();
  const handlers = new Map();
  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  for (const [, attrs, body] of html.matchAll(scriptRe)) {
    if (/\bsrc\s*=/i.test(attrs)) continue; // external file: covered by 'self'
    if (/type\s*=\s*["']application\/json["']/i.test(attrs)) continue; // data, not code
    scripts.set(sha256(body), body.slice(0, 70).replace(/\s+/g, ' '));
  }
  const handlerRe = /\son[a-z]+\s*=\s*"([^"]*)"/gi;
  for (const [, value] of html.matchAll(handlerRe)) handlers.set(sha256(value), value);
  return { scripts, handlers };
}

function readPolicy(file, regex, label) {
  const match = readFileSync(file, 'utf8').match(regex);
  if (!match) throw new Error(`${label}: could not find the ${HEADER} value in ${relative(ROOT, file)}`);
  return match[1];
}

function scriptSrcHashes(policy) {
  const directive = policy.split(';').map((d) => d.trim()).find((d) => d.startsWith('script-src '));
  if (!directive) throw new Error('policy has no script-src directive');
  return new Set(directive.split(/\s+/).slice(1).filter((t) => t.startsWith("'sha256-")));
}

try {
  let files;
  try {
    files = htmlFiles(DIST);
  } catch {
    throw new Error(`build output not found at ${relative(ROOT, DIST)}; run "ng build" first`);
  }
  if (files.length === 0) throw new Error('no HTML files in the build output');

  const needed = new Map(); // hash -> description
  const scriptHashes = new Set();
  const handlerHashes = new Set();
  for (const file of files) {
    const { scripts, handlers } = inlineHashes(readFileSync(file, 'utf8'));
    for (const [h, text] of scripts) { scriptHashes.add(h); needed.set(h, `inline script "${text}…"`); }
    for (const [h, text] of handlers) { handlerHashes.add(h); needed.set(h, `inline event handler "${text}"`); }
  }

  const tomlPolicy = readPolicy(NETLIFY_TOML, /Content-Security-Policy-Report-Only\s*=\s*"([^"]*)"/, 'netlify.toml');
  const routePolicy = readPolicy(SERVER_ROUTES, /CSP_REPORT_ONLY\s*=\s*\r?\n?\s*"([^"]*)"/, 'app.routes.server.ts');

  const problems = [];
  if (tomlPolicy !== routePolicy) {
    problems.push('the policy in netlify.toml differs from CSP_REPORT_ONLY in src/app/app.routes.server.ts');
  }

  // The SSR function (404 page, unknown survey ids) does not get netlify.toml's
  // static headers, so the same security headers are repeated in the server routes.
  const SECURITY_HEADERS = ['X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy'];
  const tomlText = readFileSync(NETLIFY_TOML, 'utf8');
  const routesText = readFileSync(SERVER_ROUTES, 'utf8');
  for (const name of SECURITY_HEADERS) {
    const tomlValue = tomlText.match(new RegExp(`^\\s*${name}\\s*=\\s*"([^"]*)"`, 'm'))?.[1];
    const routeValue = routesText.match(new RegExp(`'${name}':\\s*'([^']*)'`))?.[1];
    if (tomlValue === undefined) problems.push(`${name} is missing from netlify.toml`);
    if (routeValue === undefined) problems.push(`${name} is missing from SERVER_RENDERED_HEADERS in src/app/app.routes.server.ts`);
    if (tomlValue !== undefined && routeValue !== undefined && tomlValue !== routeValue) {
      problems.push(`${name} differs: netlify.toml has "${tomlValue}", app.routes.server.ts has "${routeValue}"`);
    }
  }
  const listed = scriptSrcHashes(tomlPolicy);
  const missing = [...needed.keys()].filter((h) => !listed.has(h));
  const stale = [...listed].filter((h) => !needed.has(h));
  for (const h of missing) problems.push(`missing from script-src: ${h}  (${needed.get(h)})`);
  for (const h of stale) problems.push(`no longer needed in script-src (remove it): ${h}`);
  if (handlerHashes.size > 0 && !/\bscript-src\b[^;]*'unsafe-hashes'/.test(tomlPolicy)) {
    problems.push("inline event handlers exist, so script-src needs 'unsafe-hashes'");
  }

  if (problems.length === 0) {
    console.log(`CSP hashes OK (${files.length} HTML files, ${scriptHashes.size} inline scripts, ${handlerHashes.size} inline handlers, policies identical, ${SECURITY_HEADERS.length} security headers identical)`);
    process.exit(0);
  }

  // Build the corrected script-src so the fix is a copy-paste.
  const parts = ["'self'", ...scriptHashes];
  if (handlerHashes.size > 0) parts.push("'unsafe-hashes'", ...handlerHashes);
  const corrected = tomlPolicy
    .split(';')
    .map((d) => d.trim())
    .map((d) => (d.startsWith('script-src ') ? `script-src ${parts.join(' ')}` : d))
    .join('; ');

  console.error('CSP check FAILED:');
  for (const p of problems) console.error(`  - ${p}`);
  console.error(`\nUse this value for ${HEADER} in BOTH netlify.toml and src/app/app.routes.server.ts:\n\n${corrected}\n`);
  process.exit(1);
} catch (error) {
  console.error(`CSP check FAILED: ${error.message}`);
  process.exit(1);
}

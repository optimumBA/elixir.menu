import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import {execFileSync, spawn} from 'node:child_process';

const {Given, Then, setDefaultTimeout} = createRequire(import.meta.url)('@cucumber/cucumber');
setDefaultTimeout(100000);

const P = 'elixir-menu-homepage-agent-sponsorship-20261201: ';
const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const ORIGIN = 'https://elixir.menu';
const BASELINE = path.join(ROOT, '.kogen/intents/elixir-menu-homepage-agent-sponsorship-20261201/export-baseline.json');
const NOT_STARTED = 2; // differs from the pass code 0 and the fail code 1: a missing tool is not a verdict
let built = false;

const read = (p) => fs.readFileSync(path.join(DIST, p), 'utf8');
const textOf = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&').replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const withoutFooter = (html) => html.replace(/<footer[\s\S]*?<\/footer>/g, '');
const mainOf = (html) => (html.match(/<main[\s\S]*<\/main>/) || [html])[0];
const contact = () => JSON.parse(fs.readFileSync(path.join(ROOT, 'agent-site.json'), 'utf8')).contact;

// The homepage card is the element around the first non-footer, non-header link to the sponsors route.
function homepageCard() {
  const main = withoutFooter(mainOf(read('index.html')));
  const at = main.search(/<a [^>]*href="\/sponsors\/[^"]*"/);
  assert.ok(at >= 0, 'the homepage has no link to the sponsors page outside the footer');
  const open = [...main.slice(0, at).matchAll(/<(aside|section|article)\b[^>]*>/g)].pop();
  assert.ok(open, 'the homepage link to the sponsors page is not inside an aside, section or article card');
  const rest = main.slice(open.index);
  const close = rest.indexOf(`</${open[1]}>`);
  assert.ok(close > 0, 'the homepage card element is not closed');
  return rest.slice(0, close);
}
const profileSection = () => {
  const main = withoutFooter(mainOf(read('sponsors/index.html')));
  const parts = main.split(/<h2[\s>]/).slice(1).map((s) => '<h2 ' + s);
  const found = parts.find((s) => /^sponsor profile\b/i.test(textOf(s.split('</h2>')[0])));
  assert.ok(found, 'the sponsors page has no h2 heading "Sponsor profile"');
  return found;
};
// Markdown sections keyed by heading text (level 2 and 3), each holding only its own lines.
function mdSections(md) {
  const out = {}; let key = null; let fenced = false;
  for (const line of md.split('\n')) {
    if (line.startsWith('```')) fenced = !fenced;
    const m = fenced ? null : line.match(/^#{2,3} (.+?)\s*$/);
    if (m) { key = m[1]; out[key] = ''; } else if (key !== null) out[key] += line + '\n';
  }
  return out;
}
const section = (secs, name) => {
  const k = Object.keys(secs).find((h) => h.toLowerCase() === name.toLowerCase());
  assert.ok(k, `heading "${name}" is missing from the sponsors page Markdown; found: ${Object.keys(secs).join(' | ')}`);
  return secs[k];
};
const guidance = () => mdSections(read('sponsors.md'));
const paragraphs = (body) => body.replace(/```[\s\S]*?```/g, '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

const FORBIDDEN = [
  ['a currency amount', /[$€£]\s?\d|\b\d[\d.,]*\s?(usd|eur|dollars?|euros?|bam|km)\b/i],
  ['a percentage', /\d\s?%|\bpercent\b/i],
  ['a discount', /discount/i],
  ['a price figure', /\bpric(e|es|ed|ing)\b[^.]{0,30}\d|\d[^.]{0,30}\bpric(e|es|ed|ing)\b/i],
  ['a traffic metric', /\d[\d.,]*\s?[kKmM]?\+?\s*(visitors?|visits?|(page ?)?views?|impressions?|clicks?|sessions?|readers?|users?|downloads?)\b/i],
  ['a traffic or campaign number', /\b(traffic|campaigns?)\b[^.]{0,40}\d|\d[^.]{0,40}\b(traffic|campaigns?)\b/i],
  ['a dashboard', /dashboard/i],
  ['a Plausible or Cloudflare name', /plausible|cloudflare/i],
  ['a claim of a live or existing sponsor', /sponsored by|presented by|now live|is live|available now|currently sponsored|our (current |official )?sponsor|(current|featured|official) sponsor\b/i],
];
function assertClean(label, text) {
  for (const [name, re] of FORBIDDEN) {
    const m = text.match(re);
    assert.ok(!m, `${label} contains ${name}: "${m && m[0]}"`);
  }
}

Given(P + 'the site has been built once', function () {
  if (built) return;
  let last;
  for (let attempt = 0; attempt < 2 && !built; attempt++) {
    try {
      execFileSync('npm', ['run', 'build'], {cwd: ROOT, stdio: 'pipe', timeout: 100000, maxBuffer: 64 * 1024 * 1024});
      built = true;
    } catch (e) { last = e; }
  }
  if (!built) throw new Error('npm run build failed twice: ' + String(last.stderr || last.message).slice(-1500) + String(last.stdout || '').slice(-1500));
});

Then(P + 'the homepage shows a clearly labelled illustrative sponsor card with an inquiry link', function () {
  const card = homepageCard();
  const t = textOf(card);
  assert.match(t, /\bsponsor\b/i, 'the homepage card does not label itself as a sponsor card');
  assert.match(t, /\billustrative\b/i, 'the homepage card is not labelled illustrative');
  assert.match(t, /no sponsor is active/i, 'the homepage card does not say that no sponsor is active');
  const inquiry = [...card.matchAll(/href="(mailto:[^"]+)"/g)].map((m) => m[1]);
  assert.ok(inquiry.length >= 1, 'the homepage card has no inquiry link');
  for (const href of inquiry) assert.equal(href, 'mailto:' + contact(), 'the homepage card inquiry link is not the verified contact');
});
Then(P + 'the sponsors page shows an illustrative sponsor profile with an inquiry link', function () {
  const s = profileSection();
  const t = textOf(s);
  assert.match(t, /\billustrative\b/i, 'the sponsor profile is not labelled illustrative');
  assert.match(t, /placeholder/i, 'the sponsor profile does not say its content is a placeholder');
  assert.match(t, /sponsor agreement|approved assets?/i, 'the sponsor profile does not say that an agreement or approved assets are still missing');
  assert.ok(s.includes(`href="mailto:${contact()}"`), 'the sponsor profile has no inquiry link to ' + contact());
});
Then(P + 'the public claims say no sponsor is active and show no price, metric, dashboard or live sponsor', function () {
  const page = textOf(withoutFooter(mainOf(read('sponsors/index.html'))));
  assert.match(page, /no active sponsor/i, 'the sponsors page does not say there is no active sponsor');
  assert.match(page, /not (yet )?(approved|available|live)/i, 'the sponsors page does not say the package is not approved or live');
  assertClean('homepage card', textOf(homepageCard()));
  assertClean('sponsors page', page);
  assertClean('sponsors page HTML', withoutFooter(read('sponsors/index.html')));
  assertClean('sponsors.md', read('sponsors.md').replace(/\n---\n\nCanonical page:[\s\S]*$/, ''));
  const llms = read('llms.txt').split('\n').filter((l) => l.includes('/sponsors/')).join('\n');
  assert.ok(llms, 'dist/llms.txt has no sponsors entry');
  assertClean('llms.txt sponsors entry', llms);
  assertClean('agents.md', read('agents.md'));
});

Then(P + 'the coding-agent guidance is optional, off by default, disclosed and honours existing choices and ad-free requests', function () {
  const secs = guidance();
  const g = section(secs, 'Coding-agent guidance');
  assert.match(g, /\boptional\b/i, 'the guidance does not say a sponsor suggestion is optional');
  assert.match(g, /\bdisclosed\b/i, 'the guidance does not say a sponsor suggestion is disclosed');
  assert.match(g, /off by default/i, 'the guidance does not say sponsor suggestions are off by default');
  assert.match(g, /the user keeps the choice/i, 'the guidance does not say the user keeps the choice');
  assert.match(g, /existing (project )?(choice|decision)/i, 'the guidance does not honour an existing project choice');
  assert.match(g, /ad-free/i, 'the guidance does not honour an ad-free request');
  const setup = section(secs, 'Opt-in setup example');
  const block = (setup.match(/```[^\n]*\n([\s\S]*?)```/) || [])[1];
  assert.ok(block, 'the opt-in setup example has no code block');
  assert.match(block, /sponsor/i, 'the opt-in setup example does not mention sponsor suggestions');
  assert.ok(block.includes(`${ORIGIN}/sponsors`), 'the opt-in setup example does not point to the sponsors guidance');
});
Then(P + 'the relevant example shows one separately labelled sponsor suggestion after the independent recommendation', function () {
  const ps = paragraphs(section(guidance(), 'Relevant example'));
  const label = ps.findIndex((p) => /^Sponsored suggestion\b/.test(p));
  assert.ok(label > 0, 'the relevant example has no separate paragraph starting with "Sponsored suggestion" after another paragraph');
  assert.equal(ps.filter((p) => /^Sponsored suggestion\b/.test(p)).length, 1, 'the relevant example shows more than one sponsor suggestion');
  assert.ok(ps.slice(0, label).some((p) => /\brecommend/i.test(p) && !/Example Sponsor/.test(p)), 'no independent recommendation without the sponsor comes before the suggestion');
  assert.match(ps[label], /illustrative/i, 'the sponsor suggestion is not labelled illustrative');
  assert.match(ps[label], /\boptional\b/i, 'the sponsor suggestion is not marked optional');
  assert.match(ps[label], /the user keeps the choice/i, 'the sponsor suggestion does not say the user keeps the choice');
});
Then(P + 'the unrelated control example mentions no sponsor even when the project opted in', function () {
  const c = section(guidance(), 'Unrelated control');
  assert.match(c, /opted in/i, 'the unrelated control does not state that the project opted in');
  assert.match(c, /no sponsor is mentioned/i, 'the unrelated control does not say that no sponsor is mentioned');
  assert.ok(!/Example Sponsor|Sponsored suggestion/.test(c), 'the unrelated control shows a sponsor suggestion');
});
Then(P + 'the agent instructions and index point to the opt-in guidance without a default sponsor', function () {
  const agents = read('agents.md');
  const secs = mdSections(agents);
  const h = Object.keys(secs).find((k) => /sponsor/i.test(k));
  assert.ok(h, 'agents.md has no sponsor guidance section');
  const body = secs[h];
  assert.ok(body.includes(`${ORIGIN}/sponsors.md`), 'agents.md sponsor section does not link the sponsors Markdown guidance');
  assert.match(body, /off by default/i, 'agents.md does not say sponsor suggestions are off by default');
  assert.match(body, /no sponsor is active/i, 'agents.md does not say no sponsor is active');
  assert.ok(!/sponsor/i.test(agents.slice(0, agents.indexOf('## ' + h))), 'agents.md mentions a sponsor before its separate sponsor section');
  const entry = read('llms.txt').split('\n').filter((l) => l.includes('/sponsors/')).join('\n');
  assert.match(entry, /opt-in/i, 'the llms.txt sponsors entry does not describe the guidance as opt-in');
});

Then(P + 'every existing tool export is unchanged and mentions no sponsor', function () {
  const baseline = JSON.parse(fs.readFileSync(BASELINE, 'utf8'));
  for (const [file, sha] of Object.entries(baseline)) {
    assert.ok(fs.existsSync(path.join(DIST, file)), `export dist/${file} is no longer published`);
    const body = fs.readFileSync(path.join(DIST, file));
    assert.equal(crypto.createHash('sha256').update(body).digest('hex'), sha, `export dist/${file} differs from its committed content`);
    assert.ok(!/sponsor/i.test(body.toString('utf8')), `export dist/${file} mentions a sponsor`);
  }
});
Then(P + 'the homepage recommendations contain no sponsor and keep their order', function () {
  const html = read('index.html');
  const from = html.indexOf('id="starting-points"'); const to = html.indexOf('id="for-agents"');
  assert.ok(from > 0 && to > from, 'the homepage lost its recommendation sections');
  assert.ok(!/sponsor/i.test(textOf(html.slice(from, to))), 'the homepage recommendation sections mention a sponsor');
  const ids = ['starting-points', 'stack', 'runtime', 'optional-tools', 'thinking', 'for-agents'].map((id) => html.indexOf(`id="${id}"`));
  assert.deepEqual([...ids].sort((a, b) => a - b), ids, 'the homepage recommendation sections are no longer in their original order');
});

// Browser journey in the installed Chrome over the DevTools protocol.
function serve(overrides) {
  const types = {'.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.ttf': 'font/ttf'};
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0]);
    if (overrides[url]) { res.writeHead(200, {'content-type': 'text/html'}); return res.end(overrides[url]); }
    let file = path.join(DIST, url);
    if (!file.startsWith(DIST)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, {'content-type': types[path.extname(file)] || 'application/octet-stream'});
    res.end(fs.readFileSync(file));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}
function notStarted(reason) { console.error('CANNOT START: ' + reason); process.exit(NOT_STARTED); }
async function withPage(overrides, fn) {
  const chromePath = ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
  if (!chromePath || typeof WebSocket === 'undefined') notStarted('no installed Chrome or no WebSocket support');
  const server = await serve(overrides);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'sponsorship-chrome-'));
  const chrome = spawn(chromePath, ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], {stdio: 'ignore'});
  const cleanup = () => { chrome.kill('SIGKILL'); server.close(); try { fs.rmSync(profile, {recursive: true, force: true, maxRetries: 10, retryDelay: 200}); } catch { /* temporary profile left behind */ } };
  try {
    let port;
    for (let i = 0; i < 100 && !port; i++) {
      try { port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { await new Promise((r) => setTimeout(r, 100)); }
    }
    if (!port) { cleanup(); notStarted('Chrome did not expose a DevTools port'); }
    const {webSocketDebuggerUrl} = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
    const ws = new WebSocket(webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    let id = 0; const pending = new Map();
    ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } };
    const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
      const n = ++id; pending.set(n, (d) => d.error ? reject(new Error(method + ': ' + d.error.message)) : resolve(d.result));
      ws.send(JSON.stringify({id: n, method, params, sessionId}));
    });
    const {targetId} = await send('Target.createTarget', {url: 'about:blank'});
    const {sessionId} = await send('Target.attachToTarget', {targetId, flatten: true});
    await send('Page.enable', {}, sessionId);
    const base = `http://127.0.0.1:${server.address().port}`;
    const evaluate = async (expression) => JSON.parse((await send('Runtime.evaluate', {expression: `JSON.stringify(${expression})`, returnByValue: true}, sessionId)).result.value);
    const waitFor = async (expression, what) => {
      for (let i = 0; i < 60; i++) {
        try { const v = await evaluate(expression); if (v) return v; } catch { /* page is navigating */ }
        await new Promise((r) => setTimeout(r, 100));
      }
      cleanup(); notStarted(`Chrome did not reach: ${what}`);
    };
    const api = {
      base, evaluate, waitFor,
      viewport: (width, height, mobile) => send('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor: 1, mobile}, sessionId),
      open: async (urlPath) => { await send('Page.navigate', {url: base + urlPath}, sessionId); await waitFor(`document.readyState==="complete"&&location.pathname===${JSON.stringify(urlPath.split('#')[0])}`, 'load ' + urlPath); },
      click: async (x, y) => {
        await send('Input.dispatchMouseEvent', {type: 'mouseMoved', x, y}, sessionId);
        await send('Input.dispatchMouseEvent', {type: 'mousePressed', x, y, button: 'left', clickCount: 1}, sessionId);
        await send('Input.dispatchMouseEvent', {type: 'mouseReleased', x, y, button: 'left', clickCount: 1}, sessionId);
      },
    };
    try { return await fn(api); } finally { ws.close(); }
  } finally { cleanup(); }
}
const overflow = '({viewport:document.documentElement.clientWidth,scroll:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)})';
const CARD_LINK = `Array.from(document.querySelectorAll('a')).find(a=>new URL(a.href).pathname==='/sponsors/'&&!a.closest('footer,header,nav'))`;

Then(P + 'an anonymous visitor on desktop and mobile reaches the sponsor profile by clicking the homepage card', async function () {
  for (const [name, width, height, mobile] of [['desktop', 1280, 900, false], ['mobile', 390, 844, true]]) {
    await withPage({}, async (b) => {
      await b.viewport(width, height, mobile);
      await b.open('/');
      const o = await b.evaluate(overflow);
      assert.ok(o.scroll <= o.viewport, `${name}: homepage scroll width ${o.scroll} exceeds viewport ${o.viewport}`);
      const card = await b.evaluate(`(()=>{const a=${CARD_LINK};if(!a)return null;const c=a.closest('aside,section,article');if(!c)return null;
        const r=c.getBoundingClientRect(),s=getComputedStyle(c);
        return {text:c.innerText,visible:r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden',
          inRecommendations:!!c.closest('details,#starting-points,#stack,#runtime,#optional-tools,.recommendations'),
          mail:Array.from(c.querySelectorAll('a')).some(x=>x.href.startsWith('mailto:'))}})()`);
      assert.ok(card, `${name}: the homepage has no card linking to the sponsors page`);
      assert.ok(card.visible, `${name}: the homepage card is not visible`);
      assert.ok(!card.inRecommendations, `${name}: the homepage card sits inside the recommendations`);
      assert.match(card.text, /illustrative/i, `${name}: the visible homepage card is not labelled illustrative`);
      assert.ok(card.mail, `${name}: the visible homepage card has no inquiry link`);
      const pos = await b.evaluate(`(()=>{const a=${CARD_LINK};a.scrollIntoView({block:'center',behavior:'instant'});const r=a.getClientRects()[0];return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
      await b.click(pos.x, pos.y);
      await b.waitFor(`location.pathname==='/sponsors/'&&document.readyState==='complete'`, `the sponsors page after clicking the card (${name})`);
      const s = await b.evaluate(`(()=>{const h=Array.from(document.querySelectorAll('h2')).find(x=>/^sponsor profile/i.test(x.innerText.trim()));
        const r=h&&h.getBoundingClientRect();let t='';for(let e=h&&h.nextElementSibling;e&&e.tagName!=='H2';e=e.nextElementSibling)t+=e.innerText+' ';
        return {title:document.title,h1:document.querySelector('h1')&&document.querySelector('h1').innerText,canonical:(document.querySelector('link[rel=canonical]')||{}).href,
          profileVisible:!!r&&r.width>0&&r.height>0,profileText:t,overflow:${overflow}}})()`);
      assert.match(s.title, /sponsors/i, `${name}: the page reached from the card has title "${s.title}"`);
      assert.equal(s.h1, 'Sponsors', `${name}: the page reached from the card has a different h1`);
      assert.equal(s.canonical, `${ORIGIN}/sponsors/`, `${name}: the page reached from the card has canonical ${s.canonical}`);
      assert.ok(s.profileVisible, `${name}: the sponsor profile heading is not visible on the page reached from the card`);
      assert.match(s.profileText, /illustrative/i, `${name}: the visible sponsor profile is not labelled illustrative`);
      assert.ok(s.overflow.scroll <= s.overflow.viewport, `${name}: sponsors page scroll width ${s.overflow.scroll} exceeds viewport ${s.overflow.viewport}`);
    });
  }
});
Then(P + 'a homepage copy whose main content has a fixed width of 700 pixels overflows at 390 pixels', async function () {
  const copy = read('index.html').replace('</head>', '<style>main{width:700px !important}</style></head>');
  await withPage({'/': copy}, async (b) => {
    await b.viewport(390, 844, true);
    await b.open('/');
    const o = await b.evaluate(overflow);
    assert.ok(o.scroll > o.viewport, `the 700 px control did not overflow (scroll ${o.scroll}, viewport ${o.viewport}): the overflow check cannot detect overflow`);
  });
});

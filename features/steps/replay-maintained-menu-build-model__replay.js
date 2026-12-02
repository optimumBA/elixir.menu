import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import { createRequire } from 'node:module';
import * as os from 'node:os';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const model = '.kogen/models/quint-spec-replay-overhaul/model.qnt';
const read = f => fs.readFileSync(f, 'utf8');
const json = f => JSON.parse(read(f));
const hash = f => createHash('sha256').update(fs.readFileSync(f)).digest('hex');
function traceMatches(file, modes) {
  const trace = json(file);
  assert.equal(trace['#meta'].source, model, 'trace source');
  assert.equal(trace['#meta'].format, 'ITF');
  assert.equal(trace['#meta'].status, 'ok');
  assert.deepEqual(trace.states.map(s => s.mode), modes, 'mode sequence');
  trace.states.forEach((s, i) => {
    assert.equal(s['#meta'].index, i);
    assert.equal(s.cursor['#bigint'], String(i));
    assert.deepEqual(s.plan, modes.slice(1));
    assert.equal(s.indexable, s.mode === 'public');
    assert.equal(s.sitemap, s.mode === 'public');
    assert.equal(s.exports, i !== 0, 'exports effect');
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { traceMatches(process.argv[2], ['clean', 'preview']); }
  catch (e) { console.error(e.message.split('\n')[0]); process.exitCode = 1; }
} else {
  const { Given, When, Then, After } = createRequire(import.meta.url)('@cucumber/cucumber');
  const p = 'replay-maintained-menu-build-model: ';
  const scratch = w => w.menuReplayTemp ??= fs.mkdtempSync(path.join(os.tmpdir(), 'menu-model-'));
  After(function () { if (this.menuReplayTemp) fs.rmSync(this.menuReplayTemp, { recursive: true, force: true }); });
  Given(p + 'only the maintained plan omits the return to public in a disposable candidate', function () {
    const cwd = this.menuCopy = path.join(scratch(this), 'candidate');
    const git = (...args) => {
      const r = spawnSync('git', args, { encoding: 'utf8', timeout: 5000 });
      assert.equal(r.status, 0, r.stderr); return r.stdout;
    };
    for (const f of new Set(git('ls-files', '-z', '--cached', '--others', '--exclude-standard').split('\0').filter(Boolean))) {
      if (!fs.existsSync(f) || !fs.statSync(f).isFile()) continue;
      const dest = path.join(cwd, f); fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.copyFileSync(f, dest);
    }
    fs.symlinkSync(path.resolve('node_modules'), path.join(cwd, 'node_modules'), 'dir');
    fs.symlinkSync(git('rev-parse', '--absolute-git-dir').trim(), path.join(cwd, '.git'), 'dir');
    const f = path.join(cwd, model), original = read(f);
    const changed = original.replace('"preview", "preview", "public"', '"preview", "preview"');
    assert.notEqual(changed, original); fs.writeFileSync(f, changed);
  });
  When(p + 'the maintainer replays the candidate', { timeout: 110_000 }, function () {
    this.menuEvidence = path.join(scratch(this), 'evidence');
    this.menuRun = spawnSync(process.env.KOGEN_NODE || process.execPath, ['scripts/replay.mjs', this.menuEvidence], {
      cwd: this.menuCopy || process.cwd(), encoding: 'utf8', timeout: 95_000
    });
  });
  Then(p + 'the evidence binds the maintained model to these traces and full builds', function (table) {
    const r = this.menuRun, dir = this.menuEvidence;
    assert.equal(r.status, 0, r.error?.message || r.stderr);
    const paths = json(path.join(dir, 'report.json')).paths, rows = table.hashes();
    assert.deepEqual(paths.map(x => x.id), rows.map(x => x.path));
    assert.equal(json(path.join(dir, 'source.json')).files[model], hash(model));
    rows.forEach(({ path: id, modes }, i) => {
      const states = modes.split(','), entry = paths[i], file = path.join(dir, id, 'trace.itf.json');
      traceMatches(file, states);
      assert.equal(entry.traceSha256, hash(file));
      assert.equal(entry.quintCommand[entry.quintCommand.indexOf('run') + 1], model);
      assert.deepEqual(entry.builds.map(b => b.mode), states.slice(1));
      entry.builds.forEach((b, j) => {
        assert.deepEqual(b.command, ['npm', 'run', 'build']); assert.equal(b.exit, 0);
        assert.equal(b.siteMode, b.mode === 'preview' ? 'preview' : null);
        const step = path.join(dir, id, String(j + 1));
        assert.ok(read(path.join(step, 'build.log')).trim());
        for (const name of ['index.html', 'robots.txt', 'agents.md', 'app-guide.json']) {
          assert.equal(b.hashes[name], hash(path.join(step, 'dist', name)));
        }
        assert.equal(fs.existsSync(path.join(step, 'dist/sitemap.xml')), b.mode === 'public');
      });
    });
  });
  Then(p + 'the command rejects the required state sequence before building', function () {
    assert.equal(this.menuRun.status, 1, this.menuRun.error?.message || this.menuRun.stderr);
    assert.match(this.menuRun.stderr, /init: required state sequence/);
    assert.ok(!fs.existsSync(path.join(this.menuEvidence, 'report.json')));
    for (const id of ['init', 'previewFirst']) assert.ok(!fs.existsSync(path.join(this.menuEvidence, id, '1')));
  });
}

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { createRequire } from 'node:module';
const { Then } = createRequire(import.meta.url)('@cucumber/cucumber');
Then('replay-maintained-menu-build-model: the build documentation identifies the replay command and maintained model', function () {
  const contract = readFileSync('docs/agent-readability.md', 'utf8');
  for (const text of ['node scripts/replay.mjs ', '.kogen/models/quint-spec-replay-overhaul/model.qnt']) {
    assert.ok(contract.includes(text), `Build/export contract missing ${text.trim()}`);
  }
  const intent = readFileSync('.kogen/intents/replay-maintained-menu-build-model/intent.md', 'utf8');
  for (const file of [contract, intent]) {
    for (const local of [process.cwd(), homedir(), process.env.KOGEN_QUINT].filter(Boolean)) {
      assert.ok(!file.includes(local), 'Use portable paths, not locations from the acceptance host');
    }
  }
});
Then('replay-maintained-menu-build-model: the verification configuration and archived Intents retain their approved bytes', function (table) {
  this.approvedFiles = table.hashes();
  for (const { path, sha256 } of this.approvedFiles) {
    assert.equal(createHash('sha256').update(readFileSync(path)).digest('hex'), sha256, path);
  }
});
Then('replay-maintained-menu-build-model: the captured candidate identifies the same approved bytes', function () {
  const { files } = JSON.parse(readFileSync(`${this.menuEvidence}/source.json`, 'utf8'));
  for (const { path, sha256 } of this.approvedFiles) assert.equal(files[path], sha256, path);
});

import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const md = readFileSync('dist/sponsors.md', 'utf8');
const relevant = md.split('### Relevant example')[1].split('### Unrelated control')[0];
assert.match(relevant, /independent recommendation[\s\S]*\bOban\b[\s\S]*Sponsored suggestion/);
assert.match(relevant, /Sponsored suggestion[^\n]*placeholder[^\n]*monitors background jobs/i);
const workflow = md.split('## Example workflow')[1].split('## Sponsor profile')[0];
assert.match(workflow, /project opted in[^.]*relevant sponsor were active[^.]*existing project choice[^.]*ad-free request/i);
console.log('Sponsor guidance examples checked');

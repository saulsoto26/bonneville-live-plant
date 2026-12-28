// a new BUILD must also change the addresses of the film scripts, or browsers keep the old ones for ten minutes
import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const h=readFileSync(new URL('../index.html',import.meta.url),'utf8'),b=h.match(/const BUILD='(b\d+)'/)[1];
for(const f of ['film','cinema'])test(f+'.js carries '+b,()=>assert.ok(h.includes(`${f}.js?v=${b}"`)));

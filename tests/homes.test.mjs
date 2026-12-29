// the sound of the homes must not touch the narrator: people speak only in his pauses, inside the scene, and every file has a name for the console
import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const h=readFileSync(new URL('../index.html',import.meta.url),'utf8'),cut=(a,b)=>h.slice(h.indexOf(a),h.indexOf(b,h.indexOf(a))+b.length);
const get=(name,end)=>new Function(cut('const '+name+'=',end)+';return '+name)();
const SD=get('SD','];'),NARR=get('NARR','\n];'),HOMES=get('HOMES',']]};'),HMN=get('HMN',"]};");
const V={l01:7.4,l02:4.1,l03:4.5,l04:6.4,l05:2.7,w1:14.9};
test('every sound has a name and starts inside its scene',()=>Object.entries(HOMES).forEach(([sc,L])=>L.forEach(([ms,n,bus])=>{assert.ok(HMN[n],n);assert.ok(['bed','fx','vox'].includes(bus));assert.ok(ms<SD[sc]*1000)})));
test('people speak only when the narrator is silent and before their limit',()=>Object.entries(HOMES).forEach(([sc,L])=>{const v=L.filter(c=>c[2]==='vox').sort((a,b)=>a[0]-b[0]);
  v.forEach(([ms,n,,o],i)=>{assert.ok(o.to<=SD[sc]*1000);NARR[sc].forEach(([s,,,len])=>assert.ok(ms>=s+len*1000||o.to<=s,n+' over the narrator'));if(V[n]){assert.ok(ms+V[n]*1000<=o.to,n+' does not fit');if(v[i+1])assert.ok(ms+V[n]*1000<=v[i+1][0],n+' touches the next')}})}));

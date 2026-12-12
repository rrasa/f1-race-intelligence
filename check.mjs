import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
const load=name=>JSON.parse(readFileSync('dist/'+name+'.json'))
for (let track=0;track<3;track++) {
 const d=load(track)
 for (const session of [d.R,d.Q]) {
  assert.equal(session.map.length,601)
  for (const n of [1,4,16,44]) {
   const [lap,duration,sectors,...channels]=session[n]
   assert.ok(lap>0 && duration>0 && sectors.length===3)
   assert.equal(channels.length,5)
   for (const c of channels) assert.ok(c.length===601 && c.every(Number.isFinite))
   assert.equal(channels[0].at(-1),duration)
  }
 }
 assert.ok(d.tyres.length && Object.values(d.times).some(t=>t[d.laps]))
}
assert.ok(load('model').trees.length)
for (const f of ['app.css','app.js','index.html','plotly.js','mercedes.png','red-bull-racing.png','ferrari.png','mclaren.png'])assert.ok(existsSync('dist/'+f))
console.log('Verified all 24 telemetry traces, replay data, tyre samples, model and assets.')

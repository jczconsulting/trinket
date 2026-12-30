import fs from 'node:fs'
import assert from 'node:assert/strict'
import {audit} from './check.mjs'
const s=JSON.parse(fs.readFileSync(new URL('state.json',import.meta.url)))
const mark=id=>Object.assign(s.steps.find(r=>r.id===id),{status:'verified',checkedAt:'2026-01-01T00:00:00Z',receipt:'synthetic test'})
mark('instagram')
assert(audit(s).waiting.find(r=>r.id==='instagram'))
mark('preferences')
assert(!audit(s).verified.includes('preferences'))
s.brief={time:'07:30',zone:'America/Chicago',privateRoute:'private'}
mark('scheduler')
const brief=mark('brief')
assert(!audit(s).verified.includes('brief'))
Object.assign(brief,{mode:'private',jobId:'1',runReceipt:'test',nextRun:'2099-01-01T00:00:00Z',alertTest:'ok'})
assert(audit(s).verified.includes('brief'))
mark('scheduler').expiresAt='2026-01-01T00:00:01Z'
assert(!audit(s).verified.includes('brief'))
console.log('Passed skip, missing time, missing job receipt, independent brief and expired access checks')

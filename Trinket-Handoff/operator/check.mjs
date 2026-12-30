import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
export function audit(s,now=Date.now()){
const rows=s.steps, by=new Map(rows.map(r=>[r.id,r])), done=new Set(), waiting=[], gaps=[]
if(by.size!==rows.length)throw Error('Duplicate step')
for(const r of rows){
for(const dep of r.requires)if(!by.has(dep))throw Error('Unknown dependency '+dep)
}
function verify(id,trail=[]){
if(done.has(id))return true
if(trail.includes(id))throw Error('Dependency cycle '+id)
const r=by.get(id)
const missing=r.requires.filter(k=>!verify(k,[...trail,id]))
let problems=[]
if(missing.length)problems.push('needs '+missing.join(', '))
if(r.status!=='verified'||!r.receipt?.trim()||!(Date.parse(r.checkedAt)<=now))problems.push('missing verified evidence')
if(r.expiresAt&&!(Date.parse(r.expiresAt)>now))problems.push('expired or invalid date')
if(id==='preferences'){
 const p=s.brief
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(p.time)||!p.zone||!p.privateRoute)problems.push('confirm time, zone and route')
 try{new Intl.DateTimeFormat('en',{timeZone:p.zone})}catch{problems.push('unknown timezone')}
}
if(r.type==='job'){
 if(!r.jobId||!r.alertTest||!r.runReceipt||!(Date.parse(r.nextRun)>now)||!['private','draft','live'].includes(r.mode))problems.push('verify job, alert, mode, run and next occurrence')
 if(r.mode==='live'&&!r.approvalRef)problems.push('missing live approval')
}
if(!problems.length){done.add(id);return true}
return false
}
for(const r of rows){
if(verify(r.id))continue
if(r.optional&&r.status==='declined'&&r.receipt)continue
const deps=r.requires.filter(k=>!done.has(k))
const detail={id:r.id,task:r.task,status:r.status,needs:deps,next:r.next||r.task,owner:r.owner,optional:!!r.optional}
if(r.status==='blocked'&&(!r.reason||!r.next||!r.owner||!r.reviewOn))detail.incompleteBlock=true
if(r.status==='verified')detail.recheck='Check evidence, dependencies, expiry, preferences or job receipts'
;(deps.length?waiting:gaps).push(detail)
}
const open=[...gaps,...waiting]
return {verified:[...done],requiredOpen:open.filter(r=>!r.optional).length,next:gaps.find(r=>!r.optional&&r.status!=='blocked')||gaps.find(r=>!r.optional)||null,gaps,waiting,jobModes:rows.filter(r=>r.type==='job').map(r=>[r.id,done.has(r.id)?r.mode:'unverified'])}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(audit(JSON.parse(fs.readFileSync(process.argv[2]||new URL('state.json',import.meta.url)))),null,2))

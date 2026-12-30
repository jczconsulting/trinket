const definition={
Analytics:['Visits','Signups','Invites','Participants joined','Groups created','Groups drawn','Checkout starts','Paid groups','Repeat groups','Gifts delivered','Late gifts','All picks rejected','Support minutes'],
Marketing:['Posts','Impressions','Clicks','Saves','Shares','Leads','Outreach sent','Replies','Bounces','Opt-outs','Attributed signups','Attributed paid groups'],
Money:['Platform revenue','Refunds','Processing','Replacements','Shipping expense','Software','Promotion','Other expense','Gift volume'],
Issues:['Critical','Open','Investigating','Testing','Resolved'],
Reviews:['Finding','Proposed','Running','Keep','Reverse','Inconclusive'],
Automations:['Verified','Draft only','Overdue','Blocked','Failed']}
const tabs=['Overview','CRM',...Object.keys(definition)]
const fmt=n=>n==null?'—':n.toLocaleString('en-US')
const money=n=>n==null?'—':(n/100).toLocaleString('en-US',{style:'currency',currency:'USD'})
const e=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const day=n=>new Date(Date.now()-86400000*n).toISOString().slice(0,10)
const vals=(a,m)=>a.filter(r=>r.metric===m)
function sum(a,m){let rows=vals(a,m);return rows.length?rows.reduce((x,r)=>x+Number(r.amount),0):null}
export function finances(a){
const rows=a.filter(x=>x.category==='Money'&&x.metric!=='Gift volume')
const gross=sum(rows,'Platform revenue'),refund=sum(rows,'Refunds')
const net=(gross||0)-(refund||0),cost=rows.filter(r=>!['Platform revenue','Refunds'].includes(r.metric)).reduce((s,r)=>s+Number(r.amount),0)
return rows.length?[net,cost,net-cost]:[null,null,null]}
const ratio=(a,b)=>a==null||!b?'—':(100*a/b).toFixed(1)+'%'
const card=(a,b,c='')=>'<section><small>'+e(a)+'</small><strong>'+e(b)+'</strong>'+e(c)+'</section>'
const opt=(a,v)=>a.map(x=>'<option '+(v===x?'selected':'')+'>'+e(x)+'</option>').join('')
const table=(heads,rows)=>'<div class=scroll><table><thead><tr>'+heads.map(h=>'<th>'+e(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+(rows.length?'':'<p>No records here yet.</p>')+'</div>'
const field=(name,title,v='',type='text',attrs='required')=>'<label>'+title+'<input '+attrs+' type="'+type+'" name="'+name+'" value="'+e(v)+'"></label>'
const sel=(key,title,a,v)=>'<label>'+title+'<select name="'+key+'">'+opt(a,v)+'</select></label>'
const btn=(id,t)=>'<button type=button id="'+id+'">'+t+'</button>'
export function dashboard(root,{contacts,entries,save,sample=false}){
let tab='Overview',days=30,search='',filter='',editing=null
document.body.classList.add('hq')
document.title='Trinket HQ • Founder dashboard'
const $=id=>document.getElementById(id)
const on=(id,fn)=>{if($(id))$(id).onclick=fn}
const status=(r,i)=>'<button data-edit="'+i+'">Edit</button>'
function render(){
const all=entries.filter(r=>r.day<=day(0)), inRange=r=>r.day>=day(days-1), recent=all.filter(inRange), prev=all.filter(r=>r.day>=day(days*2-1)&&!inRange(r))
const due=contacts.filter(c=>c.followup&&c.followup<=day(0)&&!['Done','Do not contact'].includes(c.stage))
const bugs=all.filter(r=>r.category==='Issues'&&r.metric!=='Resolved')
const [net,cost,profit]=finances(recent), marketing=tab==='Marketing',crm=tab==='CRM',financial=tab==='Money'
const always=['Issues','Automations'].includes(tab)
let data=crm?contacts.slice():(always?all:recent).filter(r=>r.category===tab).sort((a,b)=>b.day.localeCompare(a.day))
const options=[...new Set(data.map(r=>crm?r.stage:r.source))].sort()
if(filter)data=data.filter(r=>(crm?r.stage:r.source)===filter)
if(search)data=data.filter(r=>[r.source,r.metric,r.note,r.label,r.kind,r.notes].join(' ').toLowerCase().includes(search.toLowerCase()))
let top='<div class="split"><div><small>'+(sample?'SAMPLE DATA · Changes reset on reload':'FOUNDER ONLY · STAGING')+'</small><h1>Trinket HQ</h1></div><div>'+(always||crm?'All records':'<select aria-label="Review period" id=range>'+opt(['7 days','30 days','90 days'],days+' days')+'</select>')+'</div></div><nav>'+tabs.map((t,i)=>'<button id="t'+i+'" aria-pressed="'+(t===tab)+'">'+(t==='Money'?'Profit & expenses':t)+'</button>').join('')+'</nav>'
let html=''
if(tab==='Overview'){
html='<h2>What needs you today?</h2><div class=tiles>'+card('Follow-ups due',due.length,'Open CRM')+card('Unresolved issues',bugs.length,'All dates')+card('Paid groups',fmt(sum(recent,'Paid groups')),'Recorded groups')+card('Recorded profit',money(profit),'Net of logged expenses')+'</div>'
const decision=recent.filter(x=>x.category==='Reviews').sort((a,b)=>b.day.localeCompare(a.day))[0]
html+='<aside><small>Latest review</small><h3>'+e(decision?.source||'No review recorded for this period')+'</h3>'+e(decision?.note||'Connect the sources and verify coverage before drawing conclusions.')+'</aside>'
html+='<h3>Activity compared with the previous '+days+' days</h3>'+compare(recent,prev,['Visits','Signups','Groups created','Participants joined','Groups drawn','Paid groups','Repeat groups'])+'<h3>Open work</h3>'+table(['Area','Item','Status'],[...bugs.map(x=>['Issue',e(x.source),e(x.metric)]),...due.map(x=>['CRM',e(x.label),e(x.followup)]),...all.filter(x=>x.category==='Automations'&&x.metric!=='Verified').map(x=>['Job',e(x.source),e(x.metric)])])
html+='<p>Save this private dashboard as <b>Trinket HQ</b>. '+(sample?'This is a preview. Bookmark the hosted dashboard after setup.':'Bookmark the clean /dashboard.html address. Never save a sign-in link.')+'</p>'
}else{
const comparison=prev.filter(r=>r.category===tab&&(!filter||r.source===filter)&&(!search||[r.source,r.metric,r.note].join(' ').toLowerCase().includes(search.toLowerCase())))
html='<div class=split><h2>'+({Money:'Profit & expenses',Issues:'Bugs & incidents',Reviews:'Decisions & experiments',CRM:'Contacts & follow-ups'}[tab]||tab)+'</h2>'+btn('add',crm?'+ Contact':'+ Entry')+'</div><form id=filters><input aria-label="Search" name=q placeholder="Search…" value="'+e(search)+'"><select name=f aria-label="Filter"><option value="">'+(crm?'All stages':'All sources')+'</option>'+opt(options,filter)+'</select><button>Apply</button></form>'
if(crm)html+='<p>'+data.length+' records · '+data.filter(r=>due.includes(r)).length+' due in this view</p>'
if(financial){let a=finances(data),b=finances(comparison);html+='<div class=tiles>'+['Net revenue','Expenses','Recorded profit'].map((t,i)=>card(t,money(a[i]),'Previous '+money(b[i]))).join('')+card('Gift volume',money(sum(data,'Gift volume')),'Excluded from profit')+'</div><p>USD. Platform revenue less refunds and recorded expenses. Missing entries can overstate profit. Gift volume is tracked separately.</p>'+compare(data,comparison,definition.Money,money)}
if(marketing||tab==='Analytics'){
const metrics=marketing?['Impressions','Clicks','Outreach sent','Replies']:['Visits','Signups','Checkout starts','Paid groups']
html+='<div class=tiles>'+[0,2].map(i=>card(metrics[i+1]+' / '+metrics[i],ratio(sum(data,metrics[i+1]),sum(data,metrics[i])),fmt(sum(data,metrics[i+1]))+' / '+fmt(sum(data,metrics[i])))).join('')+'</div><p>Period ratios use recorded totals, not matched customer cohorts.</p>'+compare(data,comparison,definition[tab])
if(marketing)html+='<h3>By source</h3>'+table(['Source','Clicks','Leads','Paid groups'],[...new Set(data.map(x=>x.source))].map(s=>[e(s),...['Clicks','Leads','Attributed paid groups'].map(m=>fmt(sum(data.filter(x=>x.source===s),m)))]))}
if(always)html+='<p>Update the same record as its status changes. Keep the verification receipt and date in notes.</p>'
if(tab==='Reviews')html+='<p>Log the evidence, one change, success measure, review date and result.</p>'
html+='<div id=editor></div>'+table(crm?['Name','Type','Stage','Follow-up','Notes','']:['Date','Source / item','Status or metric','Value','Notes',''],data.map((x,i)=>crm?[e(x.label),e(x.kind),e(x.stage),e(x.followup),e(x.notes),status(x,i)]:[e(x.day),e(x.source),e(x.metric),financial?money(x.amount):always||tab==='Reviews'?'':fmt(x.amount),e(x.note),status(x,i)]))
}
root.innerHTML=top+html+'<p class=foot>Dates in UTC · A dash means missing data or an undefined rate. '+(sample?'All figures are fictional.':'Pilot group events update on reload. Other metrics need verified imports or manual entries.')+'</p>'
tabs.forEach((t,i)=>on('t'+i,()=>{tab=t;filter=search='';render()}))
if($('range'))$('range').onchange=ev=>{days=parseInt(ev.target.value);render()}
if($('filters'))$('filters').onsubmit=ev=>{ev.preventDefault();search=ev.target.elements.q.value.trim().toLowerCase();filter=ev.target.elements.f.value;render()}
on('add',()=>edit({}))
root.querySelectorAll('[data-edit]').forEach(el=>el.onclick=()=>edit(data[Number(el.dataset.edit)]))
function edit(r){
if(!crm&&r.source==='Pilot'&&['Groups created','Participants joined','Groups drawn'].includes(r.metric)){$('editor').textContent='Automatic pilot events cannot be edited here.';return}
const fields=crm?field('label','Name or reference',r.label,'text','required maxlength=100')+sel('kind','Type',['Maker','Host','Customer','Partner','Order','Campaign'],r.kind)+sel('stage','Stage',['New','Contacted','Replied','Active','Done','Do not contact'],r.stage)+field('followup','Next follow-up',r.followup,'date',''):field('day','Date',r.day||day(0),'date')+field('source','Source or item',r.source,'text','required maxlength=120')+sel('metric','Metric or status',definition[tab],r.metric)+(always||tab==='Reviews'?'':field('amount',financial?'Amount in USD':'Count',financial&&r.amount!=null?r.amount/100:r.amount??'','number','required min=0 step='+(financial?'0.01':'1')))
$('editor').innerHTML='<form id=save>'+fields+'<label>Notes<textarea maxlength='+(crm?1200:2000)+' name="memo">'+e(r.notes??r.note)+'</textarea></label><button id=submit>Save</button>'+btn('cancel','Cancel')+'<p role=alert id=msg></p></form>'
on('cancel',render)
$('save').onsubmit=async ev=>{ev.preventDefault();const {memo,...x}=Object.fromEntries(new FormData(ev.target));$('submit').disabled=true
try{if(crm){x.notes=memo;x.followup=x.followup||null}else{x.note=memo;x.category=tab;x.amount=Math.round(Number(x.amount??1)*(financial?100:1));x.updated=new Date().toISOString()}
const result=await save(crm?'contacts':'hq_entries',x,r.id)
if(r.id)Object.assign(r,result);else (crm?contacts:entries).unshift(result)
filter=search='';render()
}catch(err){$('msg').textContent=err.message;$('submit').disabled=false}}
$('save').querySelector('input').focus()}
}
render()
}
function compare(current,previous,metrics,format=fmt){return table(['Measure','Current','Previous','Change'],metrics.map(k=>{const a=sum(current,k),b=sum(previous,k);return [e(k),format(a),format(b),a==null||b==null?'—':(a>b?'+':'')+format(a-b)]}))}

import {dashboard} from './dashboard.js'
const date=n=>new Date(Date.now()-86400000*n).toISOString().slice(0,10)
let id=0
const contacts=[['Linen Studio','Maker','Contacted'],['Book club','Host','Replied'],['Paper Studio','Partner','Active']].map(([label,kind,stage],i)=>({id:++id,label,kind,stage,followup:date(1-i),notes:'Sample contact'}))
const entries=[]
function add(category,source,metric,amount=1,note='',age=2){entries.push({id:++id,day:date(age),category,metric,source,amount,note})}
for(const [k,v,p] of [['Visits',240,180],['Signups',36,27],['Groups created',8,6],['Participants joined',32,24],['Groups drawn',7,5],['Checkout starts',6,5],['Paid groups',5,4],['Repeat groups',2,1]]){add('Analytics','Example site',k,v);add('Analytics','Example site',k,p,'',32)}
for(const [s,v] of [['Instagram',[1000,75,14,3]],['Facebook',[1500,90,18,2]]])['Impressions','Clicks','Leads','Attributed paid groups'].forEach((k,i)=>add('Marketing',s,k,v[i]))
add('Marketing','Maker email','Outreach sent',12);add('Marketing','Maker email','Replies',4)
for(const [k,v] of Object.entries({'Platform revenue':16500,'Gift volume':76000,Processing:2800,Replacements:1900,Software:900}))add('Money','Example ledger',k,v)
add('Reviews','Try a clearer invitation','Proposed',1,'Visits rose from 180 to 240, but signup rate held at 15%. Test one shorter invitation and review after 100 more visits. Keep the budget cap visible.')
add('Issues','Invite link on mobile','Testing',1,'Verify the fix on a second device before closing.')
add('Automations','Daily brief','Draft only',1,'Example only. Set a delivery time with your AI.')
dashboard(document.getElementById('app'),{contacts,entries,sample:true,save:async(table,row,key)=>({...row,id:key||++id})})

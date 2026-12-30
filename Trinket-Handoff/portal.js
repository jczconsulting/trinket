import {dashboard} from './dashboard.js'
import {createClient} from '@supabase/supabase-js'
const $=x=>document.getElementById(x), app=$('app'),e=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const api=CONFIG.url?createClient(CONFIG.url,CONFIG.key,{auth:{flowType:'pkce'}}):null
const check=async task=>{const {data,error}=await task;if(error)throw error;return data}
const field=(name,label,max=60)=>'<label>'+label+'<input name="'+name+'" required maxlength="'+max+'"></label>'
const b=(k,t)=>'<button id="'+k+'">'+t+'</button>'
const form=(k,h,t)=>'<form id="'+k+'">'+h+'<button>'+t+'</button></form>'
const bind=(id,fn)=>{let el=$(id);if(!el)return;el[el.tagName==='FORM'?'onsubmit':'onclick']=async ev=>{ev.preventDefault();$('error').textContent='';try{await fn(el.tagName==='FORM'?Object.fromEntries(new FormData(el)):null)}catch(err){fail(err)}}}
function fail(err){$('error').textContent=err.message||'Please try again.';scrollTo(0,0)}
const swap=args=>check(api.rpc('swap',args))
async function show(){
if(!api){app.innerHTML='<article><h1>Ready for your own workspace.</h1><p>This copy has no connected account. Follow START-HERE in the handoff kit to activate your private pilot.</p><a href="./">Try the practice swap →</a></article>';return}
const auth=api.auth, m=auth.mfa, session=(await check(auth.getSession())).session
if(!session){
app.innerHTML=form('login','<h1>Join the pilot</h1><label>Email<input name=email required type=email></label>','Email me a sign-in link')+(CONFIG.google?b('google','Continue with Google'):'')+(CONFIG.apple?b('apple','Continue with Apple'):'')
const redirectTo=location.origin+'/pilot.html'
bind('login',async({email})=>{await check(auth.signInWithOtp({email,options:{emailRedirectTo:redirectTo}}));app.textContent='Open the link on this browser. Check spam if it takes a minute.'})
for(const provider of ['google','apple'])bind(provider,()=>check(auth.signInWithOAuth({provider,options:{redirectTo}})))
return}
$('out').innerHTML=b('logout','Sign out');bind('logout',async()=>{await check(auth.signOut({scope:'local'}));location.replace('/pilot.html')})
if((await check(m.getAuthenticatorAssuranceLevel())).currentLevel!=='aal2'){
let factor=(await check(m.listFactors())).totp[0]
app.innerHTML='<h1>Verify your account</h1>'+(!factor?b('enroll','Set up an authenticator'):'')+'<div id=qr></div><div id=verify></div>'
function ask(){$('verify').innerHTML=form('otp','<label>Authenticator code<input name=code required inputmode=numeric pattern="[0-9]{6}"></label>','Verify');bind('otp',async({code})=>{await check(m.challengeAndVerify({factorId:factor.id,code}));await show()})}
if(factor)ask();else bind('enroll',async()=>{factor=await check(m.enroll({factorType:'totp',friendlyName:'Trinket '+Date.now()}));$('enroll').remove();let im=new Image();im.src=factor.totp.qr_code;im.alt='Scan with an authenticator app';$('qr').append(im);ask()});return}
const rooms=await swap({action:'list'}),owner=await check(api.rpc('founder'))
app.innerHTML='<h1>My exchanges</h1>'+b('refresh','Refresh')+rooms.map(x=>'<article><h2>'+e(x.title)+'</h2><p>'+x.count+' joined · $'+x.budget+' maximum</p>'+(x.recipient?'<h3>You got '+e(x.recipient)+'!</h3><p>'+e(x.clue)+'</p>':x.host?'<label>Private join code · share directly with invited testers<input readonly value="'+x.id+'"></label>'+b(x.id,'Lock group and draw'):'Waiting for the host to draw.')+'</article>').join('')+
form('room','<h2>Start or join</h2><label>Choose an action<select name=action><option value=create>Create</option><option value=join>Join by code</option></select></label><div id=newroom>'+field('title','Exchange name')+'<label>Maximum cost in dollars<select name=budget><option>40</option><option>25</option><option>50</option></select></label></div><div id=existing hidden><label>Join code<input name=code></label></div>'+field('nickname','Display name',30)+field('clue','Gift clue and what to avoid',200)+'<p>Only your assigned giver sees these clues. Use fictional details.</p>','Save')+'<section id=desk></section>'
bind('refresh',show)
$('room').elements.action.onchange=ev=>{const join=ev.target.value==='join';$('newroom').hidden=join;$('existing').hidden=!join;$('room').elements.title.required=!join;$('room').elements.code.required=join}
bind('room',async d=>{await swap({...d,budget:Number(d.budget),code:d.action==='join'?d.code.trim():null});await show()})
for(let r of rooms)bind(r.id,async()=>{if(confirm('Is everyone in? This locks the group and cannot be redrawn.')){await swap({action:'draw',code:r.id});await show()}})
if(!owner)return
async function readAll(table){
 const rows=[]
 for(let offset=0;;offset+=500){
 const part=await check(api.from(table).select('*').order('id').range(offset,offset+499))
 rows.push(...part)
 if(part.length<500)return rows
 }
}
const [contacts,entries]=await Promise.all([readAll('contacts'),readAll('hq_entries')])
const hq=document.createElement('section')
app.prepend(hq)
dashboard(hq,{contacts,entries,save:async(table,x,id)=>{
 const q=api.from(table)
 return check((id?q.update(x).eq('id',id):q.insert(x)).select().single())
}})
$('desk').innerHTML='<article><h2>Integration checks</h2>'+b('mail','Send test to my inbox')+b('checkout','Open $38 test checkout')+'</article>'
for(let id of ['mail','checkout'])bind(id,async()=>{if(!confirm(id==='mail'?'Send one test email to your verified address?':'Open Stripe test mode?'))return
const res=await fetch('/api/check',{method:'POST',headers:{Authorization:'Bearer '+(await check(auth.getSession())).session.access_token,'Content-Type':'application/json'},body:JSON.stringify({id})})
const data=await res.json();if(!res.ok)throw Error(data.error);if(data.url)location.assign(data.url);else alert('Test accepted by Resend.')})
}
if(api)api.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){app.replaceChildren();document.body.classList.remove('hq')}})
show().catch(fail)

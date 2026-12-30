export async function onRequestPost({request,env}){
const fail=(error,status=400)=>Response.json({error},{status})
if(!env.PILOT_ORIGIN||new URL(request.url).origin!==env.PILOT_ORIGIN||request.headers.get('Origin')!==env.PILOT_ORIGIN)return fail('Check PILOT_ORIGIN',403)
const Authorization=request.headers.get('Authorization')
if(!Authorization?.startsWith('Bearer '))return fail('Sign in',401)
const headers={Authorization,apikey:env.SUPABASE_PUBLISHABLE_KEY,'Content-Type':'application/json'}
const admin=await fetch(env.SUPABASE_URL+'/rest/v1/rpc/founder',{method:'POST',headers,body:'{}'})
if(!admin.ok||await admin.json()!==true)return fail('Founder verification required',403)
const {id}=await request.json()
if(id==='mail'&&env.RESEND_API_KEY&&env.MAIL_FROM){
const u=await fetch(env.SUPABASE_URL+'/auth/v1/user',{headers})
if(!u.ok)return fail('Sign in',401)
const user=await u.json()
if(!user.email_confirmed_at||!user.email)return fail('Verify your email')
const res=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'trinket-'+user.id+'-'+new Date().toISOString().slice(0,10)},body:JSON.stringify({from:env.MAIL_FROM,to:[user.email],subject:'Trinket pilot check',text:'Your founder test reached Resend. No invitation or order was created.'})})
return res.ok?Response.json({ok:true}):fail('Check sender verification and Resend settings')
}
if(id==='checkout'&&env.STRIPE_TEST_KEY?.startsWith('sk_test_')){
const url=env.PILOT_ORIGIN+'/pilot.html'
const res=await fetch('https://api.stripe.com/v1/checkout/sessions',{method:'POST',headers:{Authorization:'Bearer '+env.STRIPE_TEST_KEY},body:new URLSearchParams({mode:'payment',success_url:url,cancel_url:url,'line_items[0][price_data][currency]':'usd','line_items[0][price_data][product_data][name]':'Practice gift • no fulfillment','line_items[0][price_data][unit_amount]':'3800','line_items[0][quantity]':'1'})})
if(res.ok){const data=await res.json();if(data.livemode===false&&data.url?.startsWith('https://checkout.stripe.com/'))return Response.json({url:data.url})}
}
return fail('Integration unavailable. Check test settings.')
}

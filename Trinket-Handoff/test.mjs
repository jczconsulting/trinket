import {PGlite} from '@electric-sql/pglite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {onRequestPost} from './functions/api/check.js'
const db=new PGlite()
await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$select current_setting('test.uid')::uuid$$;
create function auth.jwt() returns jsonb language sql as $$select jsonb_build_object('aal',current_setting('test.aal'))$$;`)
await db.exec(readFileSync('schema.sql','utf8'))
const ids=Array.from({length:4},()=>crypto.randomUUID())
for(let id of ids)await db.query('insert into auth.users values($1)',[id])
await db.query('insert into trinket.owners values ($1)',[ids[0]])
const who=(i,level='aal2')=>db.exec("set role authenticated;set test.uid='"+ids[i]+"';set test.aal='"+level+"'")
const swap=async(action,code=null,n='Host')=>(await db.query("select public.swap($1,$2,'Test',40,$3,'clue') as result",[action,code,n])).rows[0].result
await who(0,'aal1');await assert.rejects(swap('create'));await assert.rejects(db.exec("insert into contacts(label,kind,stage) values('A','Host','New')"))
await who(0);await db.exec("insert into contacts(label,kind,stage) values('A','Host','New')")
const [{id}]=await swap('create')
await assert.rejects(swap('draw',id))
await who(1);assert.equal((await db.query('select * from contacts')).rows.length,0)
await assert.rejects(db.query('select * from trinket.people'))
await swap('join',id,'B');await who(2);await swap('join',id,'C');await assert.rejects(swap('draw',id))
await who(0);await swap('draw',id);await assert.rejects(swap('draw',id))
let matches=[]
for(let i=0;i<3;i++){await who(i);const [r]=await swap('list');matches.push(r.recipient);assert.notEqual(r.recipient,['Host','B','C'][i])}
assert.equal(new Set(matches).size,3);await who(3);await assert.rejects(swap('join',id));assert.deepEqual(await swap('list'),[])
assert.equal((await db.query('select * from hq_entries')).rows.length,0)
await assert.rejects(db.exec("insert into hq_entries(metric,source,category) values('Visits','example','Analytics')"))
await who(0,'aal1')
assert.equal((await db.query('select * from hq_entries')).rows.length,0)
await who(0)
const events=await db.query('select metric from hq_entries')
assert.deepEqual(events.rows.map(r=>r.metric).sort(),['Groups created','Groups drawn','Participants joined','Participants joined','Participants joined'])
await db.exec("insert into hq_entries(metric,source,category,ref) values('Visits','example','Analytics','one')")
await assert.rejects(db.exec("insert into hq_entries(metric,source,category,ref) values('Visits','example','Analytics','one')"))
await db.close()
const env={PILOT_ORIGIN:'https://example.org',STRIPE_TEST_KEY:'sk_live_disabled'}
const run=()=>onRequestPost({env,request:new Request(env.PILOT_ORIGIN+'/api/check',{method:'POST',headers:{Origin:env.PILOT_ORIGIN,Authorization:'Bearer dummy'},body:'{"id":"checkout"}'})})
global.fetch=async()=>Response.json(false);assert.equal((await run()).status,403)
global.fetch=async url=>{assert(url.endsWith('/founder'));return Response.json(true)}
assert.equal((await run()).status,400)
console.log('Database isolation, MFA, match, CRM and integration guard tests passed.')

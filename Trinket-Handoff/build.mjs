import {build} from 'esbuild'
const {SUPABASE_URL:url='',SUPABASE_PUBLISHABLE_KEY:key='',ENABLE_APPLE,ENABLE_GOOGLE}=process.env
if((url||key)&&(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)||!key.startsWith('sb_publishable_')))throw Error('Set a matching Supabase project URL and publishable key only')
await build({entryPoints:['portal.js'],bundle:true,minify:true,outfile:'public/portal.js',define:{CONFIG:JSON.stringify({url,key,apple:ENABLE_APPLE==='true',google:ENABLE_GOOGLE==='true'})}})
import fs from 'node:fs'
const preview=await build({entryPoints:['demo-hq.js'],bundle:true,write:false})
const logo=fs.readFileSync('public/4.webp').toString('base64')
fs.writeFileSync('Trinket-HQ-Preview.html','<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Trinket HQ sample</title><style>'+fs.readFileSync('public/hq.css','utf8')+'</style><body class=hq><header><img width=59 alt="Trinket" src="data:image/webp;base64,'+logo+'"><small>Offline preview · fictional data</small></header><main id=app></main><script>'+preview.outputFiles[0].text+'</script></body></html>')

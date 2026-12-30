import fs from 'node:fs'
const u=new URL(process.argv[2])
if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.pathname!=='/'||u.hostname.endsWith('volatilitysavant.chatgpt.site'))throw Error('Use only the verified HTTPS origin owned by Briana')
const target=u.origin+'/dashboard.html'
fs.writeFileSync('Trinket-HQ.url','[InternetShortcut]\r\nURL='+target+'\r\n')
fs.writeFileSync('Trinket-HQ.webloc','<?xml version="1.0" encoding="UTF-8"?><plist version="1.0"><dict><key>URL</key><string>'+target+'</string></dict></plist>')
console.log(target)

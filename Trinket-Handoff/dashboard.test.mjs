import {JSDOM} from 'jsdom'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {finances} from './dashboard.js'
const {window:w}=new JSDOM(fs.readFileSync('Trinket-HQ-Preview.html','utf8'),{runScripts:'dangerously'})
const $=s=>w.document.querySelector(s), txt=()=>$('main').textContent
assert.equal(w.document.querySelectorAll('nav button').length,8)
assert(txt().includes('$109.00'))
for(let i=1;i<8;i++){ $('#t'+i).click();assert($('#add'));$('#add').click();assert($('#save'));$('#cancel').click() }
$('#t1').click();$('#add').click();$('#save').elements.label.value='<b>Test</b>';$('#save').requestSubmit()
await new Promise(r=>setImmediate(r))
assert(txt().includes('<b>Test</b>'));assert.equal($('td b'),null)
$('#t4').click();$('#add').click();$('#save').elements.metric.value='Software';$('#save').elements.amount.value='9.99';$('#save').elements.source.value='Tool';$('#save').requestSubmit()
await new Promise(r=>setImmediate(r));assert(txt().includes('$99.01'))
$('#t3').click();$('#filters').elements.f.value='Facebook';$('#filters').requestSubmit();assert.equal($('tbody tr:nth-child(2) td:nth-child(2)').textContent,'1,500')
$('#t0').click();$('#range').value='90 days';$('#range').dispatchEvent(new w.Event('change'));assert(txt().includes('previous 90 days'))
assert.deepEqual(finances([]),[null,null,null])
assert.deepEqual(finances(['Refunds','Gift volume','Promotion'].map(metric=>({category:'Money',metric,amount:100}))),[-100,100,-200])
console.log('Dashboard tests passed • 8 tabs, forms, filters, period comparisons, money and escaped input')

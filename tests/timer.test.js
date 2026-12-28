import test from 'node:test'
import assert from 'node:assert/strict'
import {calculate,parse,valid} from '../js/timer.js'
import {defaults} from '../js/settings.js'
process.env.TZ='Europe/Berlin'
const at=(h,m=0)=>+new Date(2026,11,28,h,m)
const plan=(settings={},now=at(6,50),manual=null)=>calculate({...defaults(),...settings},manual,now).best
test('midnight and next-day target',()=>assert.equal(plan({rules:[]},at(22,20)).delay,510))
test('40 minutes of spin, 30 minute steps',()=>assert.equal(plan().loud,at(8,20)))
test('quarter-hour steps',()=>assert.equal(plan({step:15}).loud,at(8,5)))
test('spin exactly at 08:00 is allowed',()=>assert.equal(plan({},at(7,30),0).spinConflict,false))
test('spin before 08:00 conflicts',()=>assert.equal(plan({},at(7,29),0).spinConflict,true))
test('end at 22:00 allowed',()=>assert.equal(plan({},at(20,50),0).spinConflict,false))
test('warning keeps exact match',()=>assert.equal(plan({warn:true}).delta,0))
test('strict deadline has no solution',()=>assert.equal(plan({mode:1}),null))
test('maximum delay enforced',()=>assert.equal(plan({max:1,mode:2},at(23)),null))
test('closest tie prefers earlier',()=>assert.equal(plan({end:'09:15'}).delta,-15))
test('no later than',()=>assert.equal(plan({end:'09:20',mode:1}).delta,-20))
test('no earlier than',()=>assert.equal(plan({end:'09:10',mode:2}).delta,20))
test('overnight rule uses starting weekday',()=>{
  const c=defaults()
  c.rules[1].days=[true,false,false,false,false,false,false]
  assert.equal(plan(c,at(6),0).spinConflict,false)
  assert.equal(plan(c,at(6)+86400000,0).spinConflict,true)
})
test('overlapping rules report both conflicts',()=>{
  const c=defaults()
  c.rules[0].active=true
  const result=plan(c,at(1),0)
  assert.ok(result.washConflict && result.spinConflict)
})
test('invalid input',()=>{
  assert.ok(valid(defaults()))
  assert.ok(Number.isNaN(parse('24:00')))
  for(const step of [0,-1,1.2,NaN])assert.ok(!valid({...defaults(),step}))
  const c=defaults()
  c.programs[0].spin=71
  assert.ok(!valid(c))
})
for(const [month,date,delay] of [[2,29,60],[9,25,180]]){
  test('elapsed minutes across clock change in month '+(month+1),()=>{
    const now=+new Date(2026,month,date,1,30)
    assert.equal(plan({rules:[],end:'04:40'},now).delay,delay)
  })
}

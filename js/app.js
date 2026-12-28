import {calculate,format,parse} from './timer.js'
import {defaults,nameOf,edit} from './settings.js'
import {translate} from './translations.js'

const $=id=>document.getElementById(id)
let config=defaults(), manual=null, t
try { config=JSON.parse(localStorage.getItem('washtime')) || config } catch {}
const clock=date=>format(date.getHours()*60+date.getMinutes())

function reset(next=config) {
  config=next
  manual=null
  try { localStorage.setItem('washtime',JSON.stringify(config)) } catch {}
  t=translate(config.language)
  document.documentElement.lang=config.language
  $('language').value=config.language
  document.querySelectorAll('[data-label]').forEach(el=>el.textContent=t(el.dataset.label))
  for (const [id,label] of [['edit','title'],['minus','less'],['plus','more']])
    $(id).setAttribute('aria-label',t(label))
  $('duration').value=format(config.duration)
  $('end').value=config.end
  $('chips').replaceChildren(...config.programs.map((program,index)=>{
    const button=document.createElement('button')
    button.textContent=nameOf(program,t)
    if(index===config.index && config.duration===program.duration)button.className='active'
    button.onclick=()=>reset({...config,index,duration:program.duration})
    return button
  }))
  draw()
}

function draw() {
  const now=new Date(), tomorrow=new Date(now)
  tomorrow.setDate(now.getDate()+1)
  const day=d=>d.toDateString()===now.toDateString()?t('today'):
    d.toDateString()===tomorrow.toDateString()?t('tomorrow'):d.toLocaleDateString(config.language)
  const {goal,best}=calculate(config,manual,+now)
  const spin=Math.min(config.duration,config.programs[config.index].spin)
  $('clock').textContent=clock(now)
  $('spin').textContent=t('spin')+' · '+spin+' min'
  $('day').textContent=day(goal)+' · '+t(['closest','before','after'][config.mode])
  $('auto').hidden=manual===null
  $('minus').disabled=!best?.delay
  $('plus').disabled=!!best && best.delay+config.step>config.max*60
  $('minus').onclick=()=>{manual=best.delay-config.step;draw()}
  $('plus').onclick=()=>{manual=best?best.delay+config.step:0;draw()}
  $('plan').replaceChildren()
  if(!best){
    $('result').textContent='—'
    $('diff').textContent=t('none')
    $('status').textContent=t('advice')
    return
  }
  const {delay,delta,start,loud,end,washConflict,spinConflict}=best
  $('result').textContent=format(delay)+' h'
  $('diff').textContent=(manual===null?'':t('manual')+' · ')+
    (delta?Math.abs(delta)+' min '+t(delta<0?'early':'late'):t('exact'))
  const warnings=[]
  if(washConflict)warnings.push('⚠ '+t('washWarning'))
  if(spinConflict)warnings.push('⚠ '+t('spinWarning'))
  $('status').textContent=warnings.join('\n') || (config.rules.some(r=>r.active)?'✓ '+t('clear'):t('off'))
  for (const [label,stamp] of [['start',start],['loud',loud],['done',end]]) {
    if(label==='loud' && !spin)continue
    const row=document.createElement('article'), value=document.createElement('b'), date=new Date(stamp)
    row.className='row'
    value.textContent=day(date)+' · '+clock(date)
    row.append(t(label),value)
    $('plan').append(row)
  }
}

// Numeric keyboards need no colon key. Always display times in 24-hour notation.
document.addEventListener('input',event=>{
  const field=event.target
  if(field.inputMode!=='numeric')return
  const digits=field.value.replace(/\D/g,'').slice(0,4)
  field.value=digits.length>2?digits.slice(0,2)+':'+digits.slice(2):digits
},true)
for(const key of ['duration','end']){
  $(key).onfocus=e=>e.target.select()
  $(key).onchange=e=>{
    const value=parse(e.target.value)
    if(!Number.isFinite(value)||(key==='duration'&&!value))alert(t('invalid'))
    else config[key]=key==='duration'?value:e.target.value
    reset()
  }
}
$('language').onchange=e=>reset({...config,language:e.target.value})
$('auto').onclick=()=>reset()
for(const id of ['edit','manage','settings'])$(id).onclick=()=>edit(config,t,reset)
reset()
setInterval(draw,15000)
document.addEventListener('visibilitychange',draw)
navigator.serviceWorker?.register('./sw.js')

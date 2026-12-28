import {format,parse,valid} from './timer.js'
export const rule = (spinOnly=false) => ({
  active:spinOnly,spinOnly,from:spinOnly?'22:00':'23:00',to:spinOnly?'08:00':'05:00',days:Array(7).fill(true)
})
export const defaults = () => ({
  language:'en',max:24,step:30,mode:0,warn:false,end:'08:00',duration:70,index:0,
  programs:[{name:'Cotton 40 °C',cotton:true,duration:70,spin:40}],rules:[rule(),rule(true)]
})
export const nameOf = (p,t) => p.cotton?t('cotton'):p.name
const escape = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
export function edit(config,t,save) {
  const draft=structuredClone(config)
  const form=document.querySelector('#form'), dialog=document.querySelector('#dlg')
  const actions=[]
  function button(label,fn,attrs='') {
    const id=actions.push(fn)-1
    return `<button type="button" data-action="${id}" ${attrs}>${label}</button>`
  }
  function input(label,obj,key,type='number') {
    const value=type==='duration'?format(obj[key]):obj[key]
    const id=actions.push(el=>{
      obj[key]=type==='number'?el.valueAsNumber:type==='duration'?parse(el.value):el.value
      if(key==='name') obj.cotton=false
    })-1
    return `<label>${t(label)}<input data-bind="${id}" ${type==='number'?'type="number" min="0"':type==='text'?'maxlength="35"':'inputmode="numeric" maxlength="5"'} value="${escape(String(value))}"></label>`
  }
  function check(label,obj,key,cls='') {
    const id=actions.push(el=>obj[key]=el.checked)-1
    return `<label class="${cls}"><input type="checkbox" data-bind="${id}" ${obj[key]?'checked':''}>${label}</label>`
  }
  function select(label,obj,key,options) {
    const id=actions.push(el=>obj[key]=key==='mode'?el.selectedIndex:!!el.selectedIndex)-1
    const hint=label?button('<span>?</span>',el=>{
      const box=document.getElementById(label)
      box.hidden=!box.hidden
      el.setAttribute('aria-expanded',String(!box.hidden))
    },`class="hint" aria-label="${t('help')} – ${t(label)}" aria-controls="${label}" aria-expanded="false"`):''
    return (label?`<div>${t(label)}${hint}<div hidden class="help" id="${label}">${t(label+'Help').split('|').map(p=>'<p>'+p+'</p>').join('')}</div></div>`:'')+
      `<select aria-label="${t(label||'quiet')}" data-bind="${id}">${options.map((o,i)=>`<option ${i===+obj[key]?'selected':''}>${t(o)}</option>`).join('')}</select>`
  }
  function render() {
    actions.length=0
    form.innerHTML=`<div class="row"><h3>${t('title')}</h3>${button(t('cancel'),()=>dialog.close())}</div>
      ${input('max',draft,'max')}${input('step',draft,'step')}
      ${select('mode',draft,'mode',['closest','before','after'])}
      ${select('conflicts',draft,'warn',['strict','warn'])}
      <h3 style="margin-top:20px">${t('quiet')}</h3><small>${t('note')}</small>
      ${draft.rules.map((r,i)=>`<fieldset>${check(t('active'),r,'active')}
        ${select('',r,'spinOnly',['wash','noSpin'])}
        <div class="row">${input('from',r,'from','time')}${input('to',r,'to','time')}</div>
        ${t('days').split(' ').map((day,j)=>check(day,r.days,j,'day')).join('')}
        <div>${button(t('remove'),()=>{draft.rules.splice(i,1);render()})}</div></fieldset>`).join('')}
      ${button('＋ '+t('add'),()=>{draft.rules.push({...rule(),active:true});render()})}
      <h3 style="margin-top:20px">${t('programs')}</h3>
      ${draft.programs.map((p,i)=>{
        if(p.cotton)p.name=t('cotton')
        return `<fieldset>${input('name',p,'name','text')}${input('length',p,'duration','duration')}${input('noise',p,'spin')}
          ${button(t('remove'),()=>{
            draft.programs.splice(i,1)
            if(i<=draft.index)draft.index=Math.max(0,draft.index-1)
            render()
          },draft.programs.length===1?'disabled':'')}</fieldset>`
      }).join('')}
      ${button('＋ '+t('addProgram'),()=>{draft.programs.push({name:t('new'),duration:90,spin:15});render()})}
      <p><button class="save">${t('save')}</button></p>`
  }
  form.onclick=e=>{
    const el=e.target.closest('[data-action]')
    if(el)actions[el.dataset.action](el)
  }
  form.oninput=e=>{
    if(e.target.hasAttribute('data-bind'))actions[e.target.dataset.bind](e.target)
  }
  form.onsubmit=e=>{
    e.preventDefault()
    const p=draft.programs[draft.index]
    if(draft.programs.length!==config.programs.length || p.duration!==config.programs[config.index].duration || draft.index!==config.index)draft.duration=p.duration
    if(!valid(draft))return alert(t('invalid'))
    dialog.close()
    save(draft)
  }
  render()
  dialog.showModal()
  dialog.scrollTop=0
}

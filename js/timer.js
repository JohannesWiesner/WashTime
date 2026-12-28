export const format = minutes => [Math.floor(minutes / 60), minutes % 60]
  .map(n => String(n).padStart(2, '0')).join(':')

export function parse(value) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return NaN
  const [hours, minutes] = value.split(':').map(Number)
  return hours * 60 + minutes
}

export function valid(c) {
  const within = (n, limit) => Number.isInteger(n) && n > 0 && n <= limit
  return within(c.max,168) && within(c.step,c.max*60) && within(c.duration,1439)
    && Number.isFinite(parse(c.end)) && c.programs.length > 0
    && c.programs.every(p => p.name.trim() && within(p.duration,1439)
      && Number.isInteger(p.spin) && p.spin >= 0 && p.spin <= p.duration)
    && c.rules.every(r => Number.isFinite(parse(r.from)+parse(r.to)) && (!r.active || r.days.some(Boolean)))
}

// Build local calendar boundaries separately from elapsed timer minutes.
function windows(now,c) {
  const intervals = []
  for (const rule of c.rules.filter(r => r.active)) {
    for (let day=-1; day<=Math.ceil(c.max/24)+2; day++) {
      const start = new Date(now)
      start.setDate(start.getDate()+day)
      if (!rule.days[(start.getDay()+6)%7]) continue
      const end = new Date(start)
      start.setHours(0,parse(rule.from),0,0)
      end.setHours(rule.from>=rule.to ? 24 : 0,parse(rule.to),0,0)
      intervals.push({start:+start,end:+end,spinOnly:rule.spinOnly})
    }
  }
  return intervals
}

export function calculate(c, manual=null, timestamp=Date.now()) {
  const now = Math.floor(timestamp/60000)*60000
  const goal = new Date(now)
  goal.setHours(0,parse(c.end),0,0)
  if (+goal < now) {
    goal.setDate(goal.getDate()+1)
    goal.setHours(0,parse(c.end),0,0)
  }
  const quiet = windows(now,c)
  const spin = Math.min(c.programs[c.index].spin,c.duration)
  let best = null
  for (let delay=manual ?? 0; delay<=c.max*60; delay+=c.step) {
    const start = now+delay*60000
    const end = start+c.duration*60000
    const loud = end-spin*60000
    const delta = (end-goal)/60000
    const washConflict = quiet.some(q => !q.spinOnly && start<q.end && end>q.start)
    const spinConflict = spin>0 && quiet.some(q => loud<q.end && end>q.start)
    const row = {delay,start,loud,end,delta,washConflict,spinConflict}
    if (manual!==null) return {goal,best:row}
    if (!c.warn && (washConflict || spinConflict)) continue
    if ((c.mode===1 && delta>0) || (c.mode===2 && delta<0)) continue
    if (!best || Math.abs(delta)<Math.abs(best.delta)) best=row
  }
  return {goal,best}
}

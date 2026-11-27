const education=(()=>{const lib={};
lib["rules"] = (()=>{
const rulesUrl = 'https://static.fie.org/uploads/40/204126-Technical%20rules%20August%202026%20ang.pdf'
const groups = ['全部', '通用', '花剑', '重剑', '佩剑']

// 每道练习题与它的学习卡共享一份规则解释和条款号。
function card(id, weapon, title, answer, basis, keywords, question, options, answerIndex) {
  return { id, weapon, title, answer, basis, keywords, question, options, answerIndex }
}

const cards = [
  card('piste', '通用', 'Piste 是什么意思？', 'Piste 是比赛用的剑道。三种剑使用同样的剑道。', 't.17', ['场地','剑道','piste'], '赛场标识中的 Piste 指什么？', ['记分表','剑道','小组赛'], 1),
  card('length', '通用', '剑道有多长？', '标准比赛剑道长 14 米，中心线将它分成两半。', 't.18–19', ['多长','长度','14米'], '标准比赛剑道有多长？', ['12 米','16 米','14 米'], 2),
  card('halt', '通用', '听到 Halte 为什么停表？', 'Halte 是裁判的停止口令。比赛按有效时间计时，暂停时间不计入。', 't.23、t.37', ['停表','暂停','计时','halte','口令'], '裁判喊 Halte 时，比赛进入什么状态？', ['暂停','开始','换边'], 0),
  card('pools', '通用', '小组赛打到几分？', '标准个人小组赛先到 5 分结束。有效时间满 3 分钟时，分高的一方获胜。', 't.38', ['小组赛','五分','几分','5分'], '标准个人小组赛，一方先到几分即可结束？', ['3 分','5 分','15 分'], 1),
  card('tie', '通用', '时间到，平分怎么办？', '个人赛平分时，加赛最长 1 分钟。裁判在加赛前抽签，若加赛仍平分，由抽中优先权的一方获胜。', 't.38、t.40', ['平分','加赛','抽签','加时'], '个人赛加赛时，决定最终平分归属的抽签在何时进行？', ['加赛前','加赛后','比赛第二天'], 0),
  card('salute', '通用', '选手向谁行礼？', '比赛礼仪中的敬礼面向对手、裁判和观众。', 't.1', ['敬礼','行礼','礼仪','观众'], '击剑敬礼向谁表达尊重？', ['仅裁判','仅对手','对手、裁判和观众'], 2),
  card('foil-light', '花剑', '花剑两盏彩灯亮了，谁得分？', '两盏灯提供击中信号，裁判还要判断优先权。单看灯的颜色无法确定比分。', 't.59、t.82–89', ['双灯','两盏','两灯','亮灯','优先权','同时','得分'], '花剑两盏彩灯亮起时，还要看什么？', ['观众反应','裁判对优先权的判定','灯的位置高低'], 1),
  card('foil-off', '花剑', '花剑的无效部位信号算分吗？', '常规情况下，无效部位信号会中断比赛，该信号本身不计分。', 't.78–79', ['无效','白灯','部位'], '花剑普通无效部位信号本身值几分？', ['0 分','1 分','2 分'], 0),
  card('foil-pools', '花剑', '花剑小组赛没到 5 分也能结束吗？', '可以。有效比赛时间结束，比分例如 3 比 2，领先者即获胜。', 't.38', ['小组赛','时间','没到','比分'], '花剑小组赛时间到，比分为 3 比 2，如何记录？', ['再打至 5 分','两人都胜','按现有比分结算'], 2),
  card('epee-double', '重剑', '重剑互中，比分怎么变？', '裁判确认双方有效互中时，通常各加 1 分。决胜一分有单独规定。', 't.38、t.92', ['互中','双灯','两盏','同时','得分','优先权'], '重剑从 1 比 1 出现有效互中，比分变成多少？', ['1 比 2','2 比 2','2 比 1'], 1),
  card('epee-tie', '重剑', '重剑小组赛 4 比 4 互中呢？', '双方都不加分，保持原位置继续比赛。', 't.38.1.b', ['4比4','4:4','4：4','决胜','互中'], '重剑小组赛 4 比 4 时互中，比分如何变化？', ['5 比 4','5 比 5','仍为 4 比 4'], 2),
  card('epee-clock', '重剑', '重剑小组赛看哪一个时钟？', '看有效比赛时间。每次暂停到重新开始之间的时间不计入 3 分钟。', 't.37–38', ['计时','三分钟','时钟','小组赛'], '重剑小组赛的 3 分钟指什么？', ['有效比赛时间','进场后的总时间','连续播放录像的时长'], 0),
  card('sabre-break', '佩剑', '佩剑淘汰赛为什么到 8 分就休息？', '标准 15 分制佩剑个人淘汰赛，第一局到时或一方先到 8 分都会进入局间休息。', 't.39.1', ['8分','八分','休息','局间','淘汰赛'], '标准 15 分制佩剑个人淘汰赛第一局，一方先到几分可以提前休息？', ['5 分','8 分','10 分'], 1),
  card('sabre-light', '佩剑', '佩剑同时亮灯会自动各加一分吗？', '裁判需要按佩剑优先权规则判读这一回合。仅凭两个信号不能给双方各记一分。', 't.100–106', ['双灯','亮灯','同时','得分','优先权'], '佩剑双方都亮灯，决定比分还需要什么？', ['观众投票','慢镜头数量','裁判判读'], 2),
  card('sabre-end', '佩剑', '佩剑淘汰赛一般打到几分？', '标准个人 15 分制淘汰赛，一方先得 15 分即结束。规定时间先到时，按比分及平分规则结算。', 't.39–40', ['15分','十五','几分','淘汰赛'], '标准 15 分制佩剑淘汰赛，一方先到几分即结束？', ['15 分','8 分','10 分'], 0),
]

function compact(value) {
  return value.toLowerCase().replace(/[\s？?，,。！!]/g, '')
}
function searchCards(query, group) {
  const term = compact(query.trim())
  const named = groups.slice(2).filter(name => term.includes(name))
  const pool = cards.filter(c => (group === '全部' || c.weapon === group) &&
    (!named.length || named.includes(c.weapon) || c.weapon === '通用'))
  if (!term) return pool
  return pool.map(c => {
    const fields = [c.title, c.answer, c.weapon, c.basis, ...c.keywords].map(compact)
    const exact = fields.some(f => f.includes(term))
    const hits = c.keywords.filter(k => term.includes(compact(k)))
    const score = (exact ? 30 : 0) + hits.reduce((sum,k) => sum + compact(k).length, 0)
    return { c, score: score && score + (named.includes(c.weapon) ? 2 : 0) }
  }).filter(x => x.score > 0).sort((a,b) => b.score-a.score).map(x => x.c)
}
return  { cards, groups, rulesUrl, searchCards }

})()
lib["glossary"] = (()=>{
// 看台常见的中、英、法三语词。保留普通名词的法语重音以便查找原文。
const rows = [
  ['剑道','Piste','Piste'],['裁判','Referee','Arbitre'],['面罩','Mask','Masque'],
  ['花剑','Foil','Fleuret'],['重剑','Épée','Épée'],['佩剑','Sabre','Sabre'],
  ['小组','Pool','Poule'],['决赛','Final','Finale'],['半决赛','Semi-final','Demi-finale'],
  ['个人','Individual','Individuel'],['队伍','Team','Équipe'],['排名','Ranking','Classement'],
  ['结果','Result','Résultat'],['黄牌','Yellow card','Carton jaune'],['红牌','Red card','Carton rouge'],
  ['黑牌','Black card','Carton noir'],['停止','Halt','Halte'],['优先权','Priority','Priorité'],
  ['互中','Double hit','Coup double'],['手套','Glove','Gant']
]
const glossary = rows.map(([zh,en,fr]) => ({zh,en,fr}))
function fold(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim() }
function findTerms(text) {
  const term=fold(text)
  return glossary.filter(row => [row.zh,row.en,row.fr].some(s=>fold(s).includes(term)))
}
return  {glossary,findTerms}

})()
lib["extra-quiz"] = (()=>{
const { glossary } = lib["glossary"]
const {cards} = lib["rules"]
const terminology = glossary.map((term, i) => {
  const answerIndex = i % 3
  const options = [glossary[(i+5)%glossary.length].zh,glossary[(i+11)%glossary.length].zh]
  options.splice(answerIndex,0,term.zh)
  return {id:'term-'+i,weapon:['花剑','重剑','佩剑'].includes(term.zh)?term.zh:'通用',question:'赛场法语「'+term.fr+'」是什么意思？',options,answerIndex,
    explain:term.fr+'（法）和 '+term.en+'（英）在这里都指「'+term.zh+'」。',basis:'Piste 三语术语表'}
})
const situations = [
  ['piste','花剑和重剑要换用不同尺寸的标准剑道吗？',['要，花剑更短','不用，适用同样的剑道','只在决赛换'],1],
  ['length','一条标准剑道从中心线到一端有多长？',['5 米','14 米','7 米'],2],
  ['halt','录像长 5 分钟，小组赛仍在进行，合理吗？',['合理，暂停期间停表','不合理，录像最长 3 分钟','只有决赛能录像'],0],
  ['pools','标准个人小组赛，比分从 4 比 2 变为 5 比 2，接下来怎样？',['一定要打满 3 分钟','比赛结束','再赛一局'],1],
  ['tie','常规时间打平，加赛时间用尽仍然平分，谁胜？',['上次得分的人','排名较高的人','加赛前抽中优先权的人'],2],
  ['foil-light','家长拍到两盏花剑彩灯，仅凭这个画面能还原判决吗？',['能，红灯一方胜','不能，还要看裁判对回合的判断','能，两人都加一分'],1],
  ['foil-pools','花剑小组赛 3 分钟到，2 比 1。胜者拿到几分？',['保留实际的 2 分','补到 5 分','改为 3 分'],0],
  ['epee-double','重剑小组赛 2 比 1，裁判确认有效互中。新比分是？',['2 比 2','3 比 1','3 比 2'],2],
  ['epee-tie','重剑小组赛 4 比 4 时互中，之后位置如何？',['交换两边','保持原位置','重新抽签分边'],1],
  ['sabre-break','标准 15 分制佩剑淘汰赛第一局，3 分钟先到，双方都未到 8 分，怎么办？',['进入局间休息','一定打到 8 分才休息','比赛直接结束'],0]
]
const applied = situations.map(([id,question,options,answerIndex],i) => {
  const c=cards.find(row=>row.id===id)
  return {id:'apply-'+i,weapon:c.weapon,question,options,answerIndex,explain:c.answer,basis:'FIE 技术规则 '+c.basis}
})
return  {terminology,applied}

})()
lib["quiz"] = (()=>{
const { cards } = lib["rules"]
const { terminology, applied } = lib["extra-quiz"]
const quizQuestions = cards.map(c => ({ id:c.id, weapon:c.weapon, question:c.question, options:c.options, answerIndex:c.answerIndex, explain:c.answer, basis:'FIE 技术规则 '+c.basis })).concat(applied,terminology)
function poolFor(weapon) {
  return quizQuestions.filter(q => q.weapon === weapon || q.weapon === '通用')
}
function pickByWeapon(weapon, n) {
  const pool = shuffle(poolFor(weapon))
  if (weapon === '通用') return pool.slice(0,n)
  const specific = pool.filter(q=>q.weapon===weapon).slice(0,Math.min(2,n))
  const rest = pool.filter(q=>!specific.includes(q))
  return shuffle(specific.concat(rest.slice(0,n-specific.length)))
}
function shuffle(pool) {
  for (let end=pool.length-1; end>0; end--) {
    const pick = Math.floor(Math.random() * (end+1))
    const previous = pool[end]
    pool[end] = pool[pick]
    pool[pick] = previous
  }
  return pool
}
function countByWeapon() {
  const counts = {}
  for (const key of ['花剑','重剑','佩剑','通用']) counts[key] = poolFor(key).length
  return counts
}
return  { quizQuestions, pickByWeapon, countByWeapon }

})()
lib["cases"] = (()=>{
const { cards, rulesUrl } = lib["rules"]
const situations = [
  ['epee-tie','比分停在 4 比 4','重剑小组赛的最后阶段，双灯亮起，记分牌却没有变化。'],
  ['foil-light','两盏灯，一次判读','看台上的两位家长各看到一盏彩灯，正在等裁判示意。'],
  ['sabre-break','第一局提前休息','佩剑个人 15 分制淘汰赛，计时器还有时间，一方已拿到第 8 分。'],
  ['tie','平局后的抽签','个人赛常规时间结束，双方平分。裁判在加赛开始前先抽签。'],
]
const fencingCases = situations.map(([id,title,scenario]) => {
  const c = cards.find(entry => entry.id === id)
  return { id,title,scenario,weapon:c.weapon,dispute:c.title,ruling:c.answer,basis:'FIE 技术规则 '+c.basis,source:rulesUrl }
})
return  { fencingCases }

})()
return {...lib.rules,...lib.glossary,...lib.quiz,...lib.cases};})()
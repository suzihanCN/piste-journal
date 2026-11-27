'use strict'
const main=document.getElementById('main'), $=selector=>main.querySelector(selector)
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const types=['花剑','重剑','佩剑'],views=['选手','教练','家长']
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const uid=()=>globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
const head=(title,desc='')=>'<div class="pagehead"><h1>'+esc(title)+'</h1>'+(desc?'<p class="intro">'+esc(desc)+'</p>':'')+'</div>'
const section=html=>'<div class="workspace">'+html+'</div>'
const back='<a class="breadcrumb" href="#journal">返回我的复盘</a>'
const chips=(list,selected)=>list.map(s=>'<button class="chip" data-value="'+esc(s)+'" aria-pressed="'+(selected===s)+'">'+esc(s)+'</button>').join('')
function toast(text){const el=document.getElementById('toast');el.textContent=text;el.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.hidden=true,2600)}
const noteCard=r=>'<a class="box entry-link" href="#note/'+encodeURIComponent(r.id)+'"><span class="meta">'+esc(r.weapon)+' · '+esc(r.date)+'</span><h3>'+esc(r.title)+'</h3><span class="meta">'+(r.hasClip?'含视频 · ':'')+r.marks.length+' 个标记</span></a>'
const empty='<p class="muted">还没有手记。可以先记一句观察，之后再补比赛录像。</p>'
let route='',serial=0,dirty=false,objectURL='',pendingSave=false,ignoreHash=false
function releaseClip(){if(objectURL){URL.revokeObjectURL(objectURL);objectURL=''}}
function attach(player,blob){releaseClip();objectURL=URL.createObjectURL(blob);player.src=objectURL;player.hidden=false}
function videoTag(){return '<video id="clip" class="clip" controls playsinline webkit-playsinline preload="metadata" hidden></video>'}
function videoError(){toast('这段视频暂时无法播放，可尝试 MP4 格式。')}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}})
window.addEventListener('hashchange',()=>{if(ignoreHash){ignoreHash=false;return}if(pendingSave || (dirty&&!confirm('手记还有未保存的改动，要离开吗？'))){ignoreHash=true;location.replace('#'+(route||'home'));return}renderRoute()})
async function renderRoute(){
  dirty=false;releaseClip();const token=++serial;route=location.hash.slice(1)||'home'
  const [area,id]=route.split('/'),tab=['new','edit','note'].includes(area)?'journal':area==='cases'?'rules':area
  document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
  window.scrollTo(0,0)
  try{
    if(area==='home')await homePage(token)
    else if(area==='journal')await journalPage(token)
    else if(area==='rules')rulesPage()
    else if(area==='quiz')quizPage()
    else if(area==='cases')casesPage()
    else if(area==='sources')sourcesPage()
    else if(area==='new')await writePage(null,token)
    else if(area==='edit'||area==='note'){
      const r=await journalStore.get(id)
      if(token!==serial)return
      if(!r){main.innerHTML=section(back+head('这篇手记已不存在'));return}
      if(area==='edit')await writePage(r,token)
      else await notePage(r,token)
    }else{location.replace('#home')}
  }catch(err){if(token===serial)main.innerHTML=section(head('当前浏览器暂时无法读取手记','请允许此网站保存本地数据后重试。规则与自测仍可使用。')+'<a class="sub" href="#rules">打开规则手册</a>')}
  if(token===serial)document.title=(main.querySelector('h1')?.textContent||'首页')+' · Piste 剑道手记'
}
async function homePage(token){
  main.innerHTML='<div class="hero"><div class="hero-copy"><div class="hero-brand" aria-hidden="true">Piste.</div><h1>剑道手记</h1><p>记下比赛中值得回看的瞬间，把下一次训练想问的问题留在这里。</p><a class="cta" href="#new">写一篇复盘</a></div><img src="hero.webp" class="hero-art" alt="两位戴着面罩的击剑选手在剑道上比赛"></div>'+
    '<section class="section"><div class="section-head"><h2>最近的复盘</h2><a class="textlink" href="#journal">查看全部</a></div><div id="latest"></div></section>'+
    '<section class="section"><div class="section-head"><h2>看懂比赛</h2></div><div class="shortcuts">'+
    [['rules','Règles','规则手册','查三剑种规则与三语术语'],['quiz','Quiz','裁判自测','每轮 5 题，答完回看错题'],['cases','Cas','观赛案例','用赛场片段练习读比分']].map(([url,fr,h,d])=>'<a class="tile" href="#'+url+'"><span class="fr" lang="fr">'+fr+'</span><h3>'+h+'</h3><p class="muted">'+d+'</p></a>').join('')+'</div></section>'
  try{const list=await journalStore.list();if(token===serial)$('#latest').innerHTML=list.length?noteCard(list[0]):empty}
  catch{if(token===serial)$('#latest').textContent='此浏览器暂时无法读取本地手记。'}
}
async function journalPage(token){
  const rows=await journalStore.list();if(token!==serial)return
  main.innerHTML=section(head('我的复盘','比赛手记与视频只保存在当前浏览器。')+'<a class="cta" href="#new">写一篇复盘</a><div class="filters" id="group"></div><div id="list" class="journal-list"></div>')
  function select(group){$('#group').innerHTML=chips(['全部',...types],group);const filtered=rows.filter(r=>group==='全部'||r.weapon===group);$('#list').innerHTML=filtered.length?filtered.map(noteCard).join(''):(rows.length?'<p>该剑种暂无手记。</p>':empty)}
  $('#group').onclick=e=>{if(e.target.dataset.value)select(e.target.dataset.value)};select('全部')
}
function rulesPage(){
  main.innerHTML=section(head('规则手册','按剑种查规则，或输入你在看台上遇到的问题。')+'<div class="tabs" id="sections"></div><input class="field" type="search" aria-label="搜索规则或术语" id="q" maxlength="100"><div class="filters" id="group"></div><p id="count" class="result-count"></p><div class="stack" id="list"></div>')
  let mode='规则卡',group='全部'
  function show(){const q=$('#q').value,terms=mode==='三语术语'
    $('#sections').innerHTML=chips(['规则卡','三语术语'],mode);$('#q').placeholder=terms?'输入中文、英文或法语，如 epee':'搜「重剑互中」「8 分休息」'
    $('#group').hidden=terms;$('#group').innerHTML=chips(education.groups,group)
    const rows=terms?education.findTerms(q):education.searchCards(q,group)
    $('#count').textContent=rows.length+(terms?' 个术语':' 张规则卡')
    $('#list').innerHTML=rows.map(c=>terms?'<div class="box"><h3>'+esc(c.zh)+'</h3><p>法　'+esc(c.fr)+'　 /　 英　'+esc(c.en)+'</p></div>':
      '<details><summary>'+esc(c.title)+'<span class="meta">'+esc(c.weapon)+' · '+esc(c.basis)+'</span></summary><div class="inner"><p>'+esc(c.answer)+'</p><a class="textlink" href="'+education.rulesUrl+'" target="_blank" rel="noopener">FIE 技术规则原文</a></div></details>').join('')||'<p>没有匹配的条目，试试别的关键词。</p>'
  }
  $('#q').oninput=show;$('#sections').onclick=e=>{if(e.target.dataset.value){mode=e.target.dataset.value;$('#q').value='';show()}};$('#group').onclick=e=>{if(e.target.dataset.value){group=e.target.dataset.value;show()}};show()
}
function casesPage(){
  main.innerHTML=section(head('观赛案例','四个教学场景，点开查看规则依据。')+'<div class="filters" id="group"></div><div id="list" class="stack"></div>')
  function show(group){$('#group').innerHTML=chips(education.groups,group);$('#list').innerHTML=education.fencingCases.filter(c=>group==='全部'||c.weapon===group).map(c=>'<details><summary>'+esc(c.title)+'<span class="meta">'+esc(c.weapon)+'</span></summary><div class="inner"><p>'+esc(c.scenario)+'</p><strong>'+esc(c.dispute)+'</strong><p>'+esc(c.ruling)+'</p><a class="textlink" href="'+education.rulesUrl+'" target="_blank" rel="noopener">'+esc(c.basis)+'</a></div></details>').join('')}
  $('#group').onclick=e=>{if(e.target.dataset.value)show(e.target.dataset.value)};show('全部')
}
function sourcesPage(){main.innerHTML=section(head('官方资料','赛事与规则版本可在国际剑联官网核对。')+'<div class="stack sources">'+[[education.rulesUrl,'技术规则原文','2026 年 8 月英文版 PDF'],['https://fie.org/documents/rules','规则版本目录','查看 FIE 发布的规则文件'],['https://fie.org/events','国际赛事日历与赛果','查看即将开始和已结束的赛事']].map(([u,t,s])=>'<div class="box"><a href="'+u+'" target="_blank" rel="noopener"><strong>'+t+'</strong></a><p class="meta">'+s+'</p></div>').join('')+'</div>')}
function quizPage(){
  const counts=education.countByWeapon()
  main.innerHTML=section(head('裁判自测','每轮随机抽取 5 题，答完查看成绩与错题解析。')+'<div id="game"></div>')
  const game=$('#game');let group,questions,i,selected,locked,wrong
  function pick(){game.innerHTML='<div class="stack">'+[...types,'通用'].map(s=>'<button class="choice" data-w="'+s+'"><strong>'+s+'</strong>　<span class="meta">'+counts[s]+' 题可抽</span></button>').join('')+'</div>';game.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>start(b.dataset.w))}
  function start(w){group=w;questions=education.pickByWeapon(w,5);i=0;wrong=[];reset()}
  function reset(){locked=false;selected=-1;question()}
  function question(){const q=questions[i];game.innerHTML='<div class="box"><p class="meta">'+group+' · 第 '+(i+1)+' / '+questions.length+' 题</p><h2>'+esc(q.question)+'</h2><div class="quiz-choices">'+q.options.map((v,k)=>'<button class="choice '+(locked&&k===q.answerIndex?'right':locked&&selected===k?'wrong':'')+'" aria-pressed="'+(selected===k)+'" data-k="'+k+'">'+esc(v)+'</button>').join('')+'</div>'+(locked?'<div class="callout"><strong>'+(selected===q.answerIndex?'回答正确':'正确答案为「'+esc(q.options[q.answerIndex])+'」')+'</strong><p>'+esc(q.explain)+'</p><small>'+esc(q.basis)+'</small></div>':'')+'<button class="cta" id="next" '+(selected<0?'disabled':'')+'>'+(locked?(i===4?'查看成绩':'下一题'):'提交答案')+'</button></div>'
    game.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{if(!locked){selected=Number(b.dataset.k);question()}})
    $('#next').onclick=()=>{if(!locked){locked=true;if(selected!==q.answerIndex)wrong.push(q);question()}else if(++i<questions.length)reset();else result()}
  }
  function result(){game.innerHTML='<div class="box"><span class="meta">'+group+' · 本轮结束</span><h2>'+ (5-wrong.length)+' / 5</h2></div><h2 class="section">错题回顾</h2><div class="stack">'+(wrong.map(q=>'<div class="box"><h3>'+esc(q.question)+'</h3><p>正确答案：'+esc(q.options[q.answerIndex])+'</p><p>'+esc(q.explain)+'</p><small>'+esc(q.basis)+'</small></div>').join('')||'<p>这一轮全部答对。</p>')+'</div><div class="actions"><button class="cta" id="retry">再测一轮</button><button class="sub" id="pick">更换剑种</button></div>';$('#retry').onclick=()=>start(group);$('#pick').onclick=pick}
  pick()
}

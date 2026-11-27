async function writePage(original,token){
  const row=original||{id:uid(),title:'',date:today(),weapon:'花剑',reflection:'',question:'',hasClip:false,marks:[]}
  const marks=row.marks.map(m=>({...m}));let chosen=null,at=null,originalBlob=null
  main.innerHTML=section(back+head(original?'编辑复盘':'写一篇复盘','视频和文字保存在此浏览器中。清理网站数据会删除本机手记。')+
    '<form id="editor"><label class="caption" for="name">比赛或训练名称</label><input class="field" id="name" maxlength="60" required placeholder="例如：周五俱乐部小组赛">'+
    '<div class="row"><div><label class="caption" for="date">比赛日期</label><input class="field" id="date" type="date" required></div><div><label class="caption" for="weapon">剑种</label><select class="field" id="weapon">'+types.map(w=>'<option>'+w+'</option>').join('')+'</select></div></div>'+
    '<div class="box clipbox"><label class="caption" for="file">比赛视频（可选）</label><p class="meta" id="filehint">从本机选择一段 20 MB 以内的视频。</p><input class="field" id="file" type="file" accept="video/*,.mp4,.mov,.m4v,.webm">'+videoTag()+
    '<div class="actions"><button type="button" class="sub" id="stamp" hidden>标记当前时间</button><button type="button" id="discard" class="sub" hidden>移除所选视频</button></div>'+
    '<div id="draft" hidden><label class="caption" for="moment">时间标记 <span id="when"></span></label><input class="field" id="moment" maxlength="240" placeholder="这个瞬间你观察到了什么？"><div class="actions"><button type="button" class="sub" id="add">添加标记</button><button type="button" class="remove" id="cancel">取消</button></div></div><ul class="moments" id="marks"></ul></div>'+
    '<label class="caption" for="reflection">我观察到的事</label><textarea id="reflection" class="field" maxlength="1200" placeholder="例如：暂停后，我忘了看剩余时间。"></textarea>'+
    '<label class="caption" for="question">想和教练讨论的问题</label><textarea id="question" class="field" maxlength="800" placeholder="下次训练想弄明白什么？"></textarea>'+
    '<p class="error" role="status" id="error"></p><button class="cta" id="save">保存复盘</button></form>')
  $('#name').value=row.title;$('#date').value=row.date;$('#date').max=today();$('#weapon').value=row.weapon;$('#reflection').value=row.reflection;$('#question').value=row.question
  const player=$('#clip');player.onerror=videoError
  function error(s){$('#error').textContent=s}
  function showMarks(){ $('#marks').innerHTML=marks.map(m=>'<li><button type="button" class="time" data-jump="'+m.seconds+'" '+(player.hidden?'disabled':'')+'>'+clock(m.seconds)+'</button><span>'+esc(m.text)+'</span><button class="remove" type="button" data-rm="'+esc(m.id)+'">移除</button></li>').join('') }
  $('#marks').onclick=e=>{const b=e.target;if(b.dataset.jump!==undefined)player.currentTime=Number(b.dataset.jump);if(b.dataset.rm){const i=marks.findIndex(m=>m.id===b.dataset.rm);if(i>=0)marks.splice(i,1);dirty=true;showMarks()}}
  $('#editor').oninput=()=>{dirty=true}
  function closeMark(){at=null;$('#draft').hidden=true;$('#moment').value=''}
  function commitMark(){const text=$('#moment').value.trim();if(!text){$('#moment').focus();return false}marks.push({id:uid(),seconds:at,text});marks.sort((a,b)=>a.seconds-b.seconds);closeMark();dirty=true;showMarks();return true}
  $('#stamp').onclick=()=>{player.pause();at=Math.floor(player.currentTime||0);$('#when').textContent=clock(at);$('#draft').hidden=false;$('#moment').focus()}
  $('#add').onclick=commitMark;$('#cancel').onclick=closeMark
  function selectBlob(f){attach(player,f);$('#stamp').hidden=false;$('#file').hidden=true;showMarks()}
  $('#file').onchange=e=>{const f=e.target.files[0];if(!f)return
    if(f.size>20*1024*1024){e.target.value='';error('请选择 20 MB 以内的短片。');return}
    if((f.type&&!f.type.startsWith('video/'))&&!/\.(mp4|mov|m4v|webm)$/i.test(f.name)){e.target.value='';error('请选择视频文件。');return}
    error('');chosen=f;dirty=true;selectBlob(f);$('#discard').hidden=false;$('#filehint').textContent=f.name}
  $('#discard').onclick=()=>{chosen=null;releaseClip();player.removeAttribute('src');player.load();player.hidden=true;closeMark();$('#file').value='';$('#file').hidden=false;$('#discard').hidden=true;$('#stamp').hidden=true;marks.splice(0,marks.length,...row.marks);$('#filehint').textContent='从本机选择一段 20 MB 以内的视频。';showMarks()}
  showMarks()
  if(row.hasClip){$('#file').hidden=true;originalBlob=await journalStore.clip(row.id);if(token!==serial)return
    if(originalBlob){selectBlob(originalBlob);$('#filehint').textContent='已保存的视频，可播放或添加时间标记。'}else{$('#file').hidden=false;$('#filehint').textContent='原视频副本不可用，可重新选择同一片段。'}}
  $('#editor').onsubmit=async event=>{event.preventDefault();if(pendingSave)return
    const title=$('#name').value.trim();if(!title){error('请填写比赛或训练名称。');$('#name').focus();return}
    if(at!==null && $('#moment').value.trim())commitMark()
    pendingSave=true;$('#save').disabled=true;error('')
    const record={...row,title,date:$('#date').value,weapon:$('#weapon').value,reflection:$('#reflection').value.trim(),question:$('#question').value.trim(),hasClip:!!(chosen||originalBlob||row.hasClip),marks,updated:Date.now()}
    try{await journalStore.save(record,chosen,original?.updated);dirty=false;toast('已保存到本机');location.hash='note/'+record.id}
    catch(err){error(err.message==='conflict'?'这篇手记已在另一窗口更改，请重新打开后再编辑。':'保存失败。请检查浏览器的可用空间，或移除所选视频后保存文字。')}
    finally{pendingSave=false;const b=$('#save');if(b)b.disabled=false}
  }
}
async function notePage(r,token){
  main.innerHTML=section(back+head(r.title,r.date+' · '+r.weapon)+'<div class="tools"><a class="sub" href="#edit/'+encodeURIComponent(r.id)+'">编辑手记</a></div>'+videoTag()+'<p id="clipmsg" class="meta"></p>'+
    (r.marks.length?'<section class="section"><h2>片段标记</h2><ul class="moments">'+r.marks.map(m=>'<li><button class="time" data-t="'+m.seconds+'" disabled>'+clock(m.seconds)+'</button><span>'+esc(m.text)+'</span></li>').join('')+'</ul></section>':'')+
    '<section class="section"><h2>复盘摘要</h2><div class="filters" id="views"></div><div class="box" id="summary"></div></section><div class="actions"><button class="danger" id="delete">删除手记</button></div>')
  function setView(v){$('#views').innerHTML=chips(views,v);const cols=v==='教练'?[['选手想请教的问题',r.question],['选手的现场观察',r.reflection]]:[[v==='家长'?'孩子记下的事':'我的观察',r.reflection],[v==='家长'?'可以一起聊聊':'留给教练的问题',r.question]]
    $('#summary').innerHTML=cols.map(([title,text])=>'<h3>'+title+'</h3><p class="memo">'+esc(text||'尚未填写')+'</p>').join('<hr>')}
  $('#views').onclick=e=>{if(e.target.dataset.value)setView(e.target.dataset.value)};setView('选手')
  $('#delete').onclick=async()=>{if(!confirm('删除这篇手记和本机视频副本？相册原片会保留。'))return;try{await journalStore.remove(r.id);location.hash='journal'}catch{toast('删除失败，请重试。')}}
  if(r.hasClip){const blob=await journalStore.clip(r.id);if(token!==serial)return
    if(blob){const player=$('#clip');attach(player,blob);player.onerror=videoError;main.querySelectorAll('[data-t]').forEach(b=>{b.disabled=false;b.onclick=()=>{player.currentTime=Number(b.dataset.t);player.scrollIntoView({block:'center',behavior:'smooth'})}})}
    else $('#clipmsg').textContent='视频副本已不可用，文字和标记仍可阅读。'}
}
renderRoute()

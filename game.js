const atlas = '2347990754_7ac0d0b056_o.jpg';
const guideItems = [
  '浦邊－1','北山','田浦','山后','后頭','夏墅','頂蘭','官路邊','下蘭','古崗',
  '后沙','碧山－2','碧山－1','安岐','水頭','劉澳','西吳－2','西吳－1','東沙尾','安和新莊',
  '東溪','官埤','金門城－1','東山','金門城－2','大地','中蘭','斗門','湖下'
];
const towns = {
  connect: { town:'金寧鄉', title:'風獅爺對對碰', instruction:'先點一張風獅爺圖片，再點右側正確的所在地名稱。', items:[
    ['北山'],['湖下'],['安岐'],['田浦'],['山后']
  ]},
  flip: { town:'金沙鎮', title:'風獅爺翻翻樂', instruction:'先觀察全部十張卡片十秒，再找出照片與名稱的配對。', items:[
    ['下蘭',1,0],['中蘭',2,0],['頂蘭',3,0],['浦邊－1',4,0],['劉澳',6,0],['斗門',4,1]
  ]},
  quiz: { town:'金湖鎮', title:'風獅爺猜猜看', instruction:'觀察風獅爺照片，從三個選項中選出正確名稱。', items:[
    ['西吳－1'],['西吳－2'],['山后'],['碧山－1'],['碧山－2'],['東溪'],['東山'],['東沙尾'],['大地'],['田浦']
  ]},
  sequence: { town:'金城鎮', title:'風獅爺點點名', instruction:'每題記住四尊風獅爺的出現順序；遮住後，從打亂的選項依序點選。', items:[
    ['安和新莊'],['夏墅'],['水頭'],['官路邊'],['官埤'],['金門城－1'],['金門城－2'],['古崗']
  ]},
  hunt: { town:'烈嶼鄉', title:'風獅爺碎片謎', instruction:'每題只揭露照片四分之一，搭配一句外觀線索猜出正確名稱。', items:[
    ['后沙'],['后頭'],['北山'],['湖下'],['安岐'],['田浦']
  ]}
};
const huntClues={
  '后沙':'圖片線索：灰色石獅披著紅色與灰色布料。',
  '后頭':'圖片線索：淺色石獅站姿端正，身上繫著紅線。',
  '北山':'圖片線索：淺灰石獅披著醒目的紅色斗篷。',
  '湖下':'圖片線索：色彩明亮，身上有紅色披風與彩繪裝飾。',
  '安岐':'圖片線索：外形細長，保留天然石材色澤。'
};
const modeOrder=['connect','flip','quiz','sequence','hunt'];
let state={playerName:'',avatar:'scope',mode:null,score:0,lives:3,step:0,correct:0,total:0,selected:null,current:null,completed:new Set(),runId:'',endingTimer:null};
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const shuffle=a=>[...a].sort(()=>Math.random()-.5);
const pick=(a,n)=>shuffle(a).slice(0,n);
function shuffleDifferent(items){let result=shuffle(items);for(let tries=0;tries<12&&result.every((item,index)=>item[0]===items[index][0]);tries++)result=shuffle(items);if(result.every((item,index)=>item[0]===items[index][0]))result=[...items].reverse();return result}
function lion(item,extra=''){const src=`assets/lions/${item[0]}.png?v=20260815-9`;return `<div class="lion ${extra}"><img src="${src}" alt="完整的${item[0]}風獅爺照片"></div>`}
function rankTitle(score=state.score){return score>=15000?'金門守護王':score>=10000?'風獅達人':score>=6000?'巡守高手':'迷彩新兵'}
function hud(){ $('#scoreHud').textContent=state.score.toLocaleString(); $('#livesHud').textContent='♥'.repeat(state.lives)+'♡'.repeat(3-state.lives); $('#stageHud').textContent=state.mode?towns[state.mode].town:(state.playerName?'金門地圖':'—');$('#titleHud').textContent=rankTitle(); }
function showScreen(id){$$('.screen').forEach(x=>x.classList.remove('active'));$(`#${id}`).classList.add('active');window.scrollTo({top:0,behavior:'smooth'})}
function feedback(ok,text){const box=$('#feedback');box.className='feedback '+(ok?'good':'bad');box.textContent=text;}
function reward(ok,name){if(ok){state.score+=500;state.correct++;feedback(true,`答對了！這是「${name}風獅爺」，獲得 500 打賞金。`)}else{state.score=Math.max(0,state.score-100);state.lives=Math.max(0,state.lives-1);feedback(false,'再觀察一次！本次扣除 100 打賞金。')}hud()}
function setProgress(){ $('#progressLabel').textContent=`進度 ${Math.min(state.step+1,state.total)}／${state.total}`; }
function openMode(mode){if(state.previewTimer)clearInterval(state.previewTimer);const total=mode==='sequence'?6:mode==='flip'?5:Math.min(6,towns[mode].items.length);Object.assign(state,{mode,lives:3,step:0,correct:0,total,selected:null,current:null,previewTimer:null,huntQueue:mode==='hunt'?shuffle(towns.hunt.items).slice(0,total):null});showScreen('game');$('#townLabel').textContent=towns[mode].town;$('#modeTitle').textContent=towns[mode].title;$('#instructions').textContent=towns[mode].instruction;$('#feedback').className='feedback';$('#feedback').textContent=`${state.playerName}，準備好就開始挑戰！`;hud();render()}
function render(){setProgress();({connect:renderConnect,flip:renderFlip,quiz:renderQuiz,sequence:renderSequence,hunt:renderHunt})[state.mode]()}
function maybeFinish(){if(state.step>=state.total){state.score+=900;markCompleted(state.mode);hud();setTimeout(()=>state.completed.size===modeOrder.length?showEnding():showResult(),450);return true}return false}
function showEvent(){const events=[
 {type:'機會',icon:'★',title:'博狀元大獎！',text:'獺獺和風獅爺抽中狀元！',score:900},
 {type:'機會',icon:'魚',title:'巡守補給！',text:'村民送來一籃新鮮小魚。',score:500},
 {type:'命運',icon:'!',title:'颱風來了！',text:'風獅爺被強風吹倒，需要幫忙維修。',score:-900},
 {type:'命運',icon:'雨',title:'筆記淋濕了！',text:'大雨打濕了巡守筆記。',score:-200}
 ];const e=events[Math.floor(Math.random()*events.length)];state.score=Math.max(0,state.score+e.score);hud();$('#eventType').textContent=e.type;$('#eventIcon').textContent=e.icon;$('#eventTitle').textContent=e.title;$('#eventText').textContent=e.text;$('#eventScore').textContent=`${e.score>0?'+':''}${e.score} 打賞金`;$('#eventOverlay').hidden=false}
function markCompleted(mode){state.completed.add(mode);paintCompleted()}
function paintCompleted(){$$('.town-card').forEach(card=>{const done=state.completed.has(card.dataset.mode);card.classList.toggle('completed',done);card.querySelector('small').textContent=done?'本次旅程已過關':card.dataset.mode==='connect'?'圖片 × 名稱':card.dataset.mode==='flip'?'先記十秒再配對':card.dataset.mode==='quiz'?'三選一挑戰':card.dataset.mode==='sequence'?'記住出現順序':'看四分之一猜答案'});$('#mapProgress').textContent=`${state.completed.size}／5`}
function showResult(){const accuracy=Math.round(state.correct/state.total*100);$('#resultTitle').textContent=`${towns[state.mode].town}任務成功！`;$('#resultSummary').textContent=`答對 ${state.correct}／${state.total}，正確率 ${accuracy}%，目前共有 ${state.score.toLocaleString()} 打賞金。`;$('#resultNextBtn').textContent='抽取機會／命運卡';$('#resultOverlay').hidden=false}
function showConnectFeedback(ok,item,chosen,onContinue){$('#answerVisual').innerHTML=lion(item);$('#answerKicker').textContent=ok?'配對正確':'配對錯誤';$('#answerTitle').textContent=ok?'答對了！':'再觀察一次！';$('#answerChosen').textContent=ok?`${item[0]}風獅爺`:'再試一次，你一定可以！';$('#answerCorrect').textContent='';$('#answerPoints').textContent=ok?'+500 打賞金':'－100 打賞金';$('#answerOverlay').classList.toggle('correct',ok);$('#answerOverlay').classList.toggle('wrong',!ok);$('#answerOverlay').hidden=false;$('#answerContinueBtn').onclick=()=>{$('#answerOverlay').hidden=true;onContinue()}}
function renderConnect(){const items=pick(towns.connect.items,state.total);state.current=items;$('#gameBoard').innerHTML=`<div class="connect-board"><div class="image-list">${items.map((x,i)=>`<button class="choice-card pic" data-id="${x[0]}">${lion(x)}</button>`).join('')}</div><div class="name-list">${shuffle(items).map(x=>`<button class="name-card" data-id="${x[0]}">${x[0]}</button>`).join('')}</div></div>`;$$('.choice-card.pic').forEach(b=>b.onclick=()=>{$$('.choice-card.pic').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');state.selected=b.dataset.id});$$('.name-card').forEach(b=>b.onclick=()=>{if(!state.selected)return feedback(false,'請先選左側的一張圖片。');const selectedId=state.selected;const item=state.current.find(x=>x[0]===selectedId);const chosen=b.dataset.id;const ok=chosen===selectedId;reward(ok,item[0]);showConnectFeedback(ok,item,chosen,()=>{if(ok){$(`.pic[data-id="${CSS.escape(selectedId)}"]`).classList.add('matched');b.classList.add('matched');state.step++;setProgress();state.selected=null;if(maybeFinish())return}else{$$('.choice-card.pic').forEach(x=>x.classList.remove('selected'));state.selected=null}})})}
function renderFlip(){const items=pick(towns.flip.items,Math.min(5,towns.flip.items.length));state.total=items.length;let cards=[];items.forEach(x=>{cards.push({id:x[0],kind:'pic',item:x});cards.push({id:x[0],kind:'name',item:x})});cards=shuffle(cards);state.open=[];state.previewing=true;$('#gameBoard').innerHTML=`<div class="memory-preview-bar"><strong>記憶時間：<span id="memorySeconds">10</span> 秒</strong><button id="skipMemoryBtn" class="pixel-btn secondary">直接開始</button></div><div class="flip-grid">${cards.map((c,i)=>`<button class="flip-card open preview-card" data-i="${i}" data-id="${c.id}"><span class="front">?</span><span class="back ${c.kind==='pic'?'image-back':'name-back'}">${c.kind==='pic'?lion(c.item):c.id+'風獅爺'}</span></button>`).join('')}</div>`;let seconds=10;const finishPreview=()=>{if(!state.previewing)return;state.previewing=false;if(state.previewTimer)clearInterval(state.previewTimer);state.previewTimer=null;$$('.flip-card').forEach(card=>card.classList.remove('open','preview-card'));$('.memory-preview-bar')?.remove();feedback(true,'記憶時間結束，現在開始翻牌配對！')};$('#skipMemoryBtn').onclick=finishPreview;state.previewTimer=setInterval(()=>{seconds--;const label=$('#memorySeconds');if(label)label.textContent=seconds;if(seconds<=0)finishPreview()},1000);$$('.flip-card').forEach(b=>b.onclick=()=>{if(state.previewing||b.classList.contains('open')||state.open.length===2)return;b.classList.add('open');state.open.push(b);if(state.open.length===2){const [a,c]=state.open,ok=a.dataset.id===c.dataset.id;setTimeout(()=>{reward(ok,ok?a.dataset.id:'');if(ok){a.classList.add('matched');c.classList.add('matched');state.step++;setProgress();maybeFinish()}else{a.classList.remove('open');c.classList.remove('open')}state.open=[]},550)}})}
function renderQuiz(){if(maybeFinish())return;const pool=towns.quiz.items;const target=pick(pool,1)[0];state.current=target;const answers=shuffle([target,...pick(pool.filter(x=>x!==target),2)]);$('#gameBoard').innerHTML=`<div class="quiz-layout"><div class="quiz-image">${lion(target)}</div><div class="answer-grid">${answers.map(x=>`<button class="pixel-btn secondary" data-name="${x[0]}">${x[0]}</button>`).join('')}</div></div>`;$$('.answer-grid button').forEach(b=>b.onclick=()=>{const ok=b.dataset.name===target[0];reward(ok,target[0]);if(ok){state.step++;setTimeout(render,550)}else b.disabled=true})}
function renderSequence(){if(maybeFinish())return;const seq=pick(towns.sequence.items,4);state.current=seq;state.answer=[];$('#gameBoard').innerHTML=`<div class="sequence-preview">${seq.map((x,index)=>`<div class="sequence-item"><span class="sequence-number">${index+1}</span>${lion(x)}</div>`).join('')}</div><div class="memory-cover">請記住四尊風獅爺的順序：3 秒</div>`;$('.memory-cover').style.display='none';setTimeout(()=>{$('.sequence-preview').style.display='none';$('.memory-cover').style.display='grid';$('.memory-cover').textContent='選項已打亂，請依照剛才順序點選';const opts=shuffleDifferent(seq);$('#gameBoard').insertAdjacentHTML('beforeend',`<div class="sequence-options">${opts.map(x=>`<button class="choice-card" data-name="${x[0]}">${lion(x)}<strong>${x[0]}</strong></button>`).join('')}</div>`);$$('.sequence-options button').forEach(b=>b.onclick=()=>{if(b.disabled)return;const idx=state.answer.length,ok=b.dataset.name===seq[idx][0];if(ok){b.disabled=true;b.classList.add('matched');state.answer.push(b.dataset.name);if(state.answer.length===seq.length){state.score+=500;state.correct++;state.step++;hud();feedback(true,`第 ${state.step}／${state.total} 題順序正確！獲得 500 打賞金。`);setTimeout(render,650)}}else{state.score=Math.max(0,state.score-100);state.lives=Math.max(0,state.lives-1);hud();feedback(false,'順序不對，選項會重新開放，請從第一尊再試一次。扣除 100 打賞金。');state.answer=[];$$('.sequence-options button').forEach(x=>{x.disabled=false;x.classList.remove('matched')})}})},3000)}
function renderHunt(){if(maybeFinish())return;const pool=towns.hunt.items;const target=state.huntQueue[state.step];const opts=shuffle([target,...pick(pool.filter(x=>x[0]!==target[0]),3)]);const quadrant=Math.floor(Math.random()*4);$('#gameBoard').innerHTML=`<div class="fragment-layout"><div class="fragment-window q${quadrant}">${lion(target)}</div><p class="fragment-question">第 ${state.step+1}／${state.total} 題：哪一張完整圖片和上方碎片相同？</p><div class="fragment-answers">${opts.map(x=>`<button class="fragment-choice" data-name="${x[0]}" aria-label="選擇這張風獅爺圖片">${lion(x)}</button>`).join('')}</div><div id="fragmentReveal" class="fragment-reveal" hidden></div></div>`;$$('.fragment-answers button').forEach(b=>b.onclick=()=>{const ok=b.dataset.name===target[0];reward(ok,target[0]);if(ok){$$('.fragment-answers button').forEach(x=>x.disabled=true);$('#fragmentReveal').textContent=`謎底：${target[0]}風獅爺`;$('#fragmentReveal').hidden=false;state.step++;setTimeout(render,1800)}else b.disabled=true})}
function goMap(){if(state.previewTimer)clearInterval(state.previewTimer);state.mode=null;$('#resultOverlay').hidden=true;$('#eventOverlay').hidden=true;$('#questionOverlay').hidden=true;$('#mapPlayerName').textContent=state.playerName;$('#mapAvatar').className=`mini-player avatar-${state.avatar}`;paintCompleted();showScreen('map');hud()}
function startJourney(){
  const name=$('#playerName').value.trim().replace(/\s+/g,' ').slice(0,5);
  if(!name){$('#setupError').textContent='請先輸入一個探險名字。';$('#playerName').focus();return}
  const avatar=$('input[name="avatar"]:checked')?.value||'scope';
  state={playerName:name,avatar,mode:null,score:0,lives:3,step:0,correct:0,total:0,selected:null,current:null,completed:new Set(),runId:`${Date.now()}-${Math.random().toString(16).slice(2)}`,endingTimer:null};
  $('#setupError').textContent='';goMap();
}
function getLeaderboard(){try{return JSON.parse(localStorage.getItem('windLionLeaderboard')||'[]')}catch{return[]}}
function saveLeaderboard(){const board=getLeaderboard();if(!board.some(x=>x.runId===state.runId)){board.push({runId:state.runId,name:state.playerName,avatar:state.avatar,score:state.score,date:new Date().toISOString()});board.sort((a,b)=>b.score-a.score||a.date.localeCompare(b.date));localStorage.setItem('windLionLeaderboard',JSON.stringify(board.slice(0,10)))}return getLeaderboard()}
function normalizeLeaderboard(rows){return (Array.isArray(rows)?rows:[]).map(entry=>({runId:String(entry.runId||''),name:String(entry.name||'玩家').trim().slice(0,5),avatar:['scope','map','camera'].includes(entry.avatar)?entry.avatar:'scope',score:Math.max(0,Math.floor(Number(entry.score)||0)),date:String(entry.date||'')})).sort((a,b)=>b.score-a.score||a.date.localeCompare(b.date)).slice(0,10)}
function paintLeaderboard(board){$('#leaderboardList').innerHTML='';normalizeLeaderboard(board).forEach((entry,index)=>{const li=document.createElement('li');if(entry.runId===state.runId)li.className='current-run';const rank=document.createElement('b');rank.textContent=`${index+1}`;const name=document.createElement('span');name.textContent=entry.name;const score=document.createElement('strong');score.textContent=entry.score.toLocaleString();li.append(rank,name,score);$('#leaderboardList').append(li)})}
async function renderLeaderboard(){
  const localBoard=normalizeLeaderboard(saveLeaderboard());paintLeaderboard(localBoard);
  const api=String(window.WIND_LION_LEADERBOARD_API||'').trim();
  if(!api){$('#leaderboardNote').textContent='目前顯示這台裝置的前十名。網站接上排行榜服務後，將自動改為全站玩家排行。請使用遊戲暱稱，不要填真實姓名。';return}
  $('#leaderboardNote').textContent='正在更新全站排行榜……';
  try{
    const entry={runId:state.runId,name:state.playerName.slice(0,5),avatar:state.avatar,score:state.score};
    const response=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(entry)});
    if(!response.ok)throw new Error(`HTTP ${response.status}`);
    const data=await response.json();const board=normalizeLeaderboard(data.leaderboard||data);
    if(!board.length)throw new Error('排行榜資料格式不正確');
    paintLeaderboard(board);$('#leaderboardNote').textContent='全站前十名即時排行｜請使用遊戲暱稱，不要填寫真實姓名。';
  }catch(error){console.warn('線上排行榜暫時無法連線，已改用本機排行榜。');$('#leaderboardNote').textContent='線上排行榜暫時無法連線，目前顯示這台裝置的前十名。';paintLeaderboard(localBoard)}
}
function revealFinalResults(){if(state.endingTimer)clearTimeout(state.endingTimer);$('#endingMovie').classList.add('movie-finished');$('#finalScore').textContent=state.score.toLocaleString();$('#finalTitle').textContent=rankTitle();renderLeaderboard();$('#finalResults').hidden=false;$('#finalResults').scrollIntoView({behavior:'smooth',block:'start'})}
function showEnding(){
  ['resultOverlay','questionOverlay','eventOverlay','answerOverlay'].forEach(id=>$(`#${id}`).hidden=true);
  $('#endingPlayerName').textContent=state.playerName;$('#finalResults').hidden=true;$('#endingMovie').classList.remove('movie-finished');showScreen('ending');
  state.endingTimer=setTimeout(revealFinalResults,6500);
}
function returnHome(){if(state.endingTimer)clearTimeout(state.endingTimer);$('#playerName').value='';$('input[name="avatar"][value="scope"]').checked=true;state={playerName:'',avatar:'scope',mode:null,score:0,lives:3,step:0,correct:0,total:0,selected:null,current:null,completed:new Set(),runId:'',endingTimer:null};paintCompleted();showScreen('hub');hud()}
let guideIndex=0;
function openGuide(){
  showScreen('guide');
}
function closeGuide(){
  showScreen(state.playerName?'map':'hub');
}
function showGuideDetail(index){
  guideIndex=(index+guideItems.length)%guideItems.length;
  const name=guideItems[guideIndex];
  const image=$('#guideDetailImage');
  image.src=`assets/lions/${name}.png?v=20260815-9`;
  image.alt=`${name}風獅爺放大圖片`;
  $('#guideDetailName').textContent=`${name}風獅爺`;
  $('#guidePosition').textContent=`第 ${guideIndex+1} 尊，共 ${guideItems.length} 尊`;
  $('#guideOverlay').hidden=false;
  document.body.classList.add('modal-open');
  $('#guideCloseBtn').focus();
}
function hideGuideDetail(){
  $('#guideOverlay').hidden=true;
  document.body.classList.remove('modal-open');
  $(`.guide-card[data-index="${guideIndex}"]`)?.focus();
}
$('#guideGrid').innerHTML=guideItems.map((name,index)=>`<button class="guide-card" type="button" data-index="${index}" aria-label="放大查看${name}風獅爺"><span class="guide-card-image"><img src="assets/lions/${name}.png?v=20260815-9" alt="${name}風獅爺" loading="lazy"></span><strong>${name}風獅爺</strong><small>點擊放大觀察</small></button>`).join('');
$('#guideCount').textContent=guideItems.length;
$$('.guide-card').forEach(card=>card.onclick=()=>showGuideDetail(Number(card.dataset.index)));
$('#openGuideBtn').onclick=openGuide;
$('#guideBackBtn').onclick=closeGuide;
$('#guideCloseBtn').onclick=hideGuideDetail;
$('#guidePrevBtn').onclick=()=>showGuideDetail(guideIndex-1);
$('#guideNextBtn').onclick=()=>showGuideDetail(guideIndex+1);
$('#guideOverlay').onclick=e=>{if(e.target===$('#guideOverlay'))hideGuideDetail()};
document.addEventListener('keydown',e=>{
  if($('#guideOverlay').hidden)return;
  if(e.key==='Escape')hideGuideDetail();
  if(e.key==='ArrowLeft')showGuideDetail(guideIndex-1);
  if(e.key==='ArrowRight')showGuideDetail(guideIndex+1);
});
$('#homeStartBtn').onclick=()=>showScreen('setup');
$('#setupBackBtn').onclick=()=>showScreen('hub');
$('#enterMapBtn').onclick=startJourney;
$('#playerName').addEventListener('keydown',e=>{if(e.key==='Enter')startJourney()});
$$('.town-card').forEach(b=>b.onclick=()=>openMode(b.dataset.mode));
$('#backBtn').onclick=goMap;
$('#chooseBtn').onclick=goMap;
$('#againBtn').onclick=()=>{$('#eventOverlay').hidden=true;openMode(state.mode)};
$('#resultNextBtn').onclick=()=>{$('#resultOverlay').hidden=true;$('#questionOverlay').hidden=false};
$('#questionNextBtn').onclick=()=>{$('#questionOverlay').hidden=true;showEvent()};
$('#skipEndingBtn').onclick=revealFinalResults;
$('#returnHomeBtn').onclick=returnHome;
paintCompleted();hud();

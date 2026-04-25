// ── Theme ──────────────────────────────────────────────
const themeBtn = document.getElementById('themeBtn');
if(localStorage.getItem('theme')==='dark'){document.body.classList.add('dark');themeBtn.textContent='☀️ Светлая';}
themeBtn.onclick=()=>{
  document.body.classList.toggle('dark');
  const d=document.body.classList.contains('dark');
  themeBtn.textContent=d?'☀️ Светлая':'🌙 Тёмная';
  localStorage.setItem('theme',d?'dark':'light');
};

// ── Scroll ─────────────────────────────────────────────
const scrollBtn=document.getElementById('scrollTopBtn');
const bar=document.getElementById('progress-bar');
window.addEventListener('scroll',()=>{
  const s=document.documentElement.scrollTop;
  const h=document.documentElement.scrollHeight-document.documentElement.clientHeight;
  bar.style.width=(s/h*100)+'%';
  scrollBtn.style.display=s>300?'flex':'none';
});
scrollBtn.onclick=()=>window.scrollTo({top:0,behavior:'smooth'});

// ── Section navigation ─────────────────────────────────
const SECTIONS=['main','anno','r1','r2','r3','r4','r5','r6','r7','r8',
  'p1','p2','p3','p4','p5','p6','p7','p8',
  't1','t2','t3','t4','t5','t6','t7','t8','gloss','trainers','flash','match','blitz','fillword','sorter','oddone','sources'];

function show(id){
  document.querySelectorAll('.section').forEach(s=>s.classList.remove('active'));
  const el=document.getElementById(id);
  if(el){el.classList.add('active');}
  window.scrollTo({top:0,behavior:'smooth'});
  history.replaceState(null,'','#'+id);
}

// Load from hash
const hash=location.hash.replace('#','');
if(hash && SECTIONS.includes(hash)) show(hash);

// ── Hint toggle ────────────────────────────────────────
function toggleHint(id){
  const el=document.getElementById(id);
  el.classList.toggle('visible');
}

// ── Progress tracking ──────────────────────────────────
const TASKS=['p1','p2','p3','p4','p5','p6','p7','p8'];
const TASK_LABELS=['Задание 1','Задание 2','Задание 3','Задание 4','Задание 5','Задание 6','Задание 7','Задание 8'];
let done=JSON.parse(localStorage.getItem('doneTasks')||'[]');

function renderProgress(){
  const c=document.getElementById('progressSteps');
  if(!c)return;
  c.innerHTML='';
  TASKS.forEach((t,i)=>{
    const b=document.createElement('span');
    const isDone=done.includes(t);
    b.className='step-badge'+(isDone?' done':'');
    b.innerHTML=isDone
      ? `<span style="font-size:1rem;line-height:1">✅</span>${TASK_LABELS[i]}`
      : `<span style="font-size:.9rem;opacity:.5">○</span>${TASK_LABELS[i]}`;
    b.onclick=()=>show(t);
    c.appendChild(b);
  });
  const cnt=document.getElementById('progressCount');
  if(cnt) cnt.textContent=`(${done.length} / ${TASKS.length})`;
}

function resetProgress(){
  done=[];
  localStorage.removeItem('doneTasks');
  renderProgress();
}

function markDone(id){
  if(!done.includes(id)){done.push(id);localStorage.setItem('doneTasks',JSON.stringify(done));}
  renderProgress();
}

renderProgress();

// ── Quiz ───────────────────────────────────────────────
function checkQuiz(wrapperId, answers){
  const wrap=document.getElementById(wrapperId);
  if(!wrap)return;
  let score=0;
  const total=Object.keys(answers).length;

  // Reset styles
  wrap.querySelectorAll('.opt').forEach(o=>o.classList.remove('correct','wrong'));

  Object.entries(answers).forEach(([name,correct])=>{
    const opts=wrap.querySelectorAll(`input[name="${name}"]`);
    opts.forEach(inp=>{
      const opt=inp.closest('.opt');
      if(inp.value===correct){
        opt.classList.add('correct');
        if(inp.checked) score++;
      } else if(inp.checked){
        opt.classList.add('wrong');
      }
    });
  });

  const pct=Math.round(score/total*100);
  const res=wrap.querySelector('.quiz-result');
  if(pct===100){
    res.className='quiz-result success';
    res.innerHTML=`🎉 Отлично! ${score}/${total} — ${pct}%. Вы отлично знаете материал!`;
  } else if(pct>=60){
    res.className='quiz-result partial';
    res.innerHTML=`📚 Хорошо! ${score}/${total} — ${pct}%. Повторите разделы с ошибками.`;
  } else {
    res.className='quiz-result fail';
    res.innerHTML=`📖 Нужно повторить! ${score}/${total} — ${pct}%. Правильные ответы выделены зелёным.`;
  }
  res.style.display='block';
  res.scrollIntoView({behavior:'smooth',block:'nearest'});
}

// ── Glossary ───────────────────────────────────────────
const glossData={
  "А":[["Алгоритм","Последовательность команд для решения задачи."],["Актуатор","Устройство, преобразующее энергию в движение."]],
  "Б":[["Балка","Конструкционная деталь LEGO для каркаса."],["Bluetooth","Технология беспроводной связи ближнего радиуса."]],
  "В":[["Втулка","Деталь для фиксации осей, предотвращает люфт."]],
  "Д":[["Датчик движения","ИК-дальномер, измеряет расстояние 0–10 см."],["Датчик наклона","Распознаёт 6 положений тела в пространстве."]],
  "К":[["Конвейер","Механизм для непрерывной транспортировки объектов."],["Крутящий момент","Мера вращательного усилия мотора."]],
  "Л":[["Люфт","Нежелательный зазор в механических соединениях."]],
  "М":[["Мотор","Электродвигатель, создающий вращение."],["Механическая передача","Устройство для передачи вращения между валами."]],
  "П":[["Понижающая передача","Увеличивает момент, уменьшает скорость (i > 1)."],["Повышающая передача","Увеличивает скорость, уменьшает момент (i < 1)."],["Параллельный алгоритм","Несколько цепочек блоков, выполняемых одновременно."]],
  "Р":[["Ременная передача","Передача вращения с помощью резинового ремня."],["Редуктор","Механизм для изменения скорости и момента вращения."]],
  "С":[["Самоторможение","Свойство червячной передачи: невозможность обратного вращения."],["СмартХаб","Программируемый блок — мозг робота WeDo 2.0."]],
  "Ц":[["Цикл","Блок программирования для повторения действий."],["Центр масс","Точка, в которой сосредоточена масса конструкции."]],
  "Ч":[["Червячная передача","Передача с большим передаточным числом и самоторможением."]],
  "Ш":[["Шестерня","Зубчатое колесо для передачи вращения."],["Шасси","Несущая конструкция (рама) робота."]]
};

const gc=document.getElementById('glossContainer');
if(gc){
  Object.entries(glossData).forEach(([letter,terms])=>{
    const g=document.createElement('div'); g.className='gloss-group';
    const l=document.createElement('div'); l.className='gloss-letter';
    l.innerHTML=`${letter} <span class="arrow">▼</span>`;
    const items=document.createElement('div'); items.className='gloss-items';
    terms.forEach(([t,d])=>{
      const p=document.createElement('p');
      p.innerHTML=`<strong>${t}</strong> — ${d}`;
      items.appendChild(p);
    });
    l.onclick=()=>{
      const open=items.style.display==='block';
      items.style.display=open?'none':'block';
      l.classList.toggle('open',!open);
    };
    g.appendChild(l); g.appendChild(items); gc.appendChild(g);
  });
}
// ── Timer ──────────────────────────────────────────────
let timerStart=parseInt(localStorage.getItem('timerStart')||Date.now());
let timerPaused=false;
let timerPausedAt=parseInt(localStorage.getItem('timerPausedAt')||0);
localStorage.setItem('timerStart',timerStart);

function updateTimer(){
  if(timerPaused) return;
  const elapsed=Math.floor((Date.now()-timerStart)/1000);
  const m=String(Math.floor(elapsed/60)).padStart(2,'0');
  const s=String(elapsed%60).padStart(2,'0');
  const el=document.getElementById('timerDisplay');
  if(el) el.textContent=`${m}:${s}`;
}

function toggleTimer(){
  const btn=document.getElementById('timerPauseBtn');
  const dot=document.getElementById('timerDot');
  if(timerPaused){
    // resume: shift start forward by paused duration
    timerStart=Date.now()-timerPausedAt;
    localStorage.setItem('timerStart',timerStart);
    timerPaused=false;
    if(btn) btn.textContent='⏸';
    if(dot){dot.classList.remove('paused');}
  } else {
    timerPausedAt=Math.floor((Date.now()-timerStart)/1000)*1000;
    timerPaused=true;
    if(btn) btn.textContent='▶';
    if(dot){dot.classList.add('paused');}
  }
}

function resetTimer(){
  timerStart=Date.now();
  timerPaused=false;
  timerPausedAt=0;
  localStorage.setItem('timerStart',timerStart);
  localStorage.removeItem('timerPausedAt');
  const btn=document.getElementById('timerPauseBtn');
  const dot=document.getElementById('timerDot');
  if(btn) btn.textContent='⏸';
  if(dot) dot.classList.remove('paused');
  const el=document.getElementById('timerDisplay');
  if(el) el.textContent='00:00';
}

setInterval(updateTimer,1000);
updateTimer();

// ── Gear calculator ────────────────────────────────────
function calcGear(){
  const z1=parseFloat(document.getElementById('gc-z1').value)||1;
  const z2=parseFloat(document.getElementById('gc-z2').value)||1;
  const rpm=parseFloat(document.getElementById('gc-rpm').value)||150;
  const i=(z2/z1).toFixed(2);
  const outRpm=(rpm/i).toFixed(1);
  const type=i>1?'Понижающая ↓':'Повышающая ↑';
  const moment=i>1?`× ${i} (увеличивается)`:`÷ ${(1/i).toFixed(2)} (уменьшается)`;
  document.querySelector('#gc-i .chip-val').textContent=i;
  document.querySelector('#gc-type .chip-val').textContent=type;
  document.querySelector('#gc-out .chip-val').textContent=outRpm+' об/мин';
  document.querySelector('#gc-moment .chip-val').textContent=moment;
}
calcGear();

// ── Read progress bar ──────────────────────────────────
const READ_SECTIONS=['r1','r2','r3','r4','r5','r6','r7','r8'];
function updateReadBar(id){
  if(!READ_SECTIONS.includes(id)) return;
  const sec=document.getElementById(id);
  if(!sec) return;
  const bar=document.getElementById('rb-'+id);
  if(!bar) return;
  const rect=sec.getBoundingClientRect();
  const secH=sec.offsetHeight;
  const visible=Math.min(window.innerHeight-rect.top, secH);
  const pct=Math.max(0,Math.min(100,(visible/secH)*100));
  bar.style.width=pct+'%';
}
let currentSection='main';
const _origShow=show;
window.addEventListener('scroll',()=>{ updateReadBar(currentSection); });

// Patch show() to track current section
const __show=show;
window.show=function(id){
  currentSection=id;
  __show(id);
  setTimeout(()=>updateReadBar(id),100);
};

// ── Confetti ───────────────────────────────────────────
function launchConfetti(){
  const canvas=document.getElementById('confettiCanvas');
  canvas.style.display='block';
  const ctx=canvas.getContext('2d');
  canvas.width=window.innerWidth;
  canvas.height=window.innerHeight;
  const pieces=Array.from({length:120},()=>({
    x:Math.random()*canvas.width, y:Math.random()*-canvas.height,
    r:Math.random()*6+4, c:`hsl(${Math.random()*360},90%,55%)`,
    vx:(Math.random()-0.5)*4, vy:Math.random()*4+2,
    rot:Math.random()*360, vr:(Math.random()-0.5)*6
  }));
  let frame=0;
  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    pieces.forEach(p=>{
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot*Math.PI/180);
      ctx.fillStyle=p.c; ctx.fillRect(-p.r/2,-p.r/2,p.r,p.r*0.6);
      ctx.restore();
      p.x+=p.vx; p.y+=p.vy; p.rot+=p.vr;
    });
    frame++;
    if(frame<180) requestAnimationFrame(draw);
    else{ ctx.clearRect(0,0,canvas.width,canvas.height); canvas.style.display='none'; }
  }
  draw();
}

// Patch markDone to trigger confetti when all done
const _markDone=markDone;
window.markDone=function(id){
  _markDone(id);
  if(done.length===TASKS.length) setTimeout(launchConfetti,400);
};

// ── Flashcards ─────────────────────────────────────────
const FLASH_DATA=[
  ['Алгоритм','Точная последовательность команд для решения задачи'],
  ['СмартХаб','Программируемый управляющий блок — «мозг» робота WeDo 2.0'],
  ['Датчик движения','ИК-дальномер, измеряет расстояние от 0 до 10 см'],
  ['Датчик наклона','Распознаёт 6 положений: вверх, вниз, влево, вправо, нет наклона, тряска'],
  ['Передаточное число','i = Z₂ / Z₁ — отношение зубьев ведомой шестерни к ведущей'],
  ['Понижающая передача','Передача с i > 1: увеличивает момент, уменьшает скорость'],
  ['Повышающая передача','Передача с i < 1: увеличивает скорость, уменьшает момент'],
  ['Червячная передача','Передача с самоторможением: червяк вращает колесо, но не наоборот'],
  ['Ременная передача','Передача вращения через резиновый ремень между шкивами, КПД ~95%'],
  ['Люфт','Нежелательный зазор в механических соединениях, снижающий точность'],
  ['Цикл','Блок программирования для многократного повторения действий'],
  ['Линейный алгоритм','Алгоритм, в котором команды выполняются строго по порядку'],
  ['Разветвляющийся алгоритм','Алгоритм с условием «Если-иначе», позволяющий роботу принимать решения'],
  ['Bluetooth LE','Версия Bluetooth с малым энергопотреблением, используется в СмартХабе'],
  ['Крутящий момент','Мера вращательного усилия мотора, измеряется в Н·мм'],
  ['Самоторможение','Свойство червячной передачи: невозможность обратного вращения'],
  ['Центр масс','Точка, в которой сосредоточена вся масса конструкции'],
  ['Редуктор','Механизм для изменения скорости и момента вращения'],
  ['Параллельный алгоритм','Несколько цепочек блоков, выполняемых одновременно'],
  ['MEMS-акселерометр','Микроэлектромеханический датчик ускорения, основа датчика наклона'],
  ['Шасси','Несущая конструкция (рама) робота'],
  ['Итерационное проектирование','Цикл: проектирование → сборка → тест → улучшение → повторение'],
  ['Блочное программирование','Визуальный способ программирования путём соединения готовых блоков'],
  ['Конические шестерни','Шестерни для передачи вращения под углом 90°'],
];

let flashDeck=[];
let flashIndex=0;
let flashKnow=0;
let flashAgain=0;
let flashFlipped=false;

function shuffle(arr){
  const a=[...arr];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}

function initFlash(){
  flashDeck=shuffle(FLASH_DATA);
  flashIndex=0; flashKnow=0; flashAgain=0; flashFlipped=false;
  document.getElementById('flash-done').style.display='none';
  document.getElementById('flash-controls').style.display='none';
  document.getElementById('flashCard').classList.remove('flipped');
  updateFlashUI();
  showFlashCard();
}

function showFlashCard(){
  if(flashIndex>=flashDeck.length){
    endFlash(); return;
  }
  flashFlipped=false;
  const card=document.getElementById('flashCard');
  card.classList.remove('flipped');
  document.getElementById('flash-term').textContent=flashDeck[flashIndex][0];
  document.getElementById('flash-def').textContent=flashDeck[flashIndex][1];
  document.getElementById('flash-controls').style.display='none';
  updateFlashUI();
}

function flipCard(){
  if(flashIndex>=flashDeck.length) return;
  flashFlipped=!flashFlipped;
  document.getElementById('flashCard').classList.toggle('flipped',flashFlipped);
  if(flashFlipped){
    document.getElementById('flash-controls').style.display='flex';
  }
}

function flashAnswer(know){
  if(know) flashKnow++; else flashAgain++;
  flashIndex++;
  updateFlashUI();
  setTimeout(showFlashCard,300);
}

function updateFlashUI(){
  const total=flashDeck.length;
  const left=Math.max(0,total-flashIndex);
  document.getElementById('fs-total').textContent=total;
  document.getElementById('fs-know').textContent=flashKnow;
  document.getElementById('fs-again').textContent=flashAgain;
  document.getElementById('fs-left').textContent=left;
  document.getElementById('flash-counter').textContent=
    flashIndex<total ? `Карточка ${flashIndex+1} из ${total}` : `Раунд завершён`;
  const pct=total>0?(flashIndex/total*100):0;
  document.getElementById('flash-prog').style.width=pct+'%';
}

function endFlash(){
  document.getElementById('flash-controls').style.display='none';
  const doneEl=document.getElementById('flash-done');
  doneEl.style.display='block';
  const pct=Math.round(flashKnow/flashDeck.length*100);
  document.getElementById('flash-done-msg').textContent=
    `Знаете: ${flashKnow} из ${flashDeck.length} (${pct}%). ${
      pct===100?'Отлично, все термины освоены! 🏆':
      pct>=70?'Хороший результат! Повторите оставшиеся термины.':
      'Рекомендуем пройти ещё раз — практика делает мастера!'
    }`;
  if(pct===100) setTimeout(launchConfetti,300);
}

// Init flashcards when section opens
const _origShowForFlash=window.show||show;
window.show=function(id){
  _origShowForFlash(id);
  if(id==='flash' && flashDeck.length===0) initFlash();
  if(id==='match' && matchPairs.length===0) initMatch();
};

// ── Match game ─────────────────────────────────────────
const MATCH_POOL=[
  ['Алгоритм','Последовательность команд для решения задачи'],
  ['СмартХаб','Программируемый блок — «мозг» робота WeDo 2.0'],
  ['Датчик движения','ИК-дальномер, измеряет расстояние 0–10 см'],
  ['Датчик наклона','Распознаёт 6 положений в пространстве'],
  ['Передаточное число','i = Z₂ / Z₁'],
  ['Червячная передача','Обладает свойством самоторможения'],
  ['Ременная передача','Передаёт вращение через резиновый ремень'],
  ['Люфт','Нежелательный зазор в соединениях'],
  ['Цикл','Блок для повторения действий'],
  ['Центр масс','Точка сосредоточения массы конструкции'],
  ['Bluetooth LE','Беспроводная связь с малым энергопотреблением'],
  ['Конические шестерни','Передают вращение под углом 90°'],
];

let matchPairs=[];
let matchSelected=null; // {side:'left'|'right', index}
let matchConnections=[]; // [{left, right}]
let matchChecked=false;

function initMatch(){
  matchSelected=null;
  matchConnections=[];
  matchChecked=false;
  document.getElementById('matchMsg').textContent='';
  // pick 6 random pairs
  const pool=shuffle(MATCH_POOL).slice(0,6);
  matchPairs=pool;
  const leftOrder=shuffle([...Array(6).keys()]);
  const rightOrder=shuffle([...Array(6).keys()]);
  renderMatch(leftOrder,rightOrder);
}

function renderMatch(leftOrder,rightOrder){
  const leftEl=document.getElementById('matchLeft');
  const rightEl=document.getElementById('matchRight');
  leftEl.innerHTML=''; rightEl.innerHTML='';
  document.getElementById('matchSvg').innerHTML='';

  leftOrder.forEach((pairIdx,i)=>{
    const el=document.createElement('div');
    el.className='match-item';
    el.dataset.side='left'; el.dataset.pair=pairIdx; el.dataset.pos=i;
    el.innerHTML=`<span class="match-dot"></span>${matchPairs[pairIdx][0]}`;
    el.onclick=()=>onMatchClick('left',pairIdx,el);
    leftEl.appendChild(el);
  });
  rightOrder.forEach((pairIdx,i)=>{
    const el=document.createElement('div');
    el.className='match-item';
    el.dataset.side='right'; el.dataset.pair=pairIdx; el.dataset.pos=i;
    el.innerHTML=`<span class="match-dot"></span>${matchPairs[pairIdx][1]}`;
    el.onclick=()=>onMatchClick('right',pairIdx,el);
    rightEl.appendChild(el);
  });
}

function onMatchClick(side,pairIdx,el){
  if(matchChecked) return;
  if(!matchSelected){
    // first click — must be left side
    if(side!=='left') return;
    matchSelected={side,pairIdx,el};
    el.classList.add('selected');
  } else {
    if(side==='left'){
      // re-select left
      matchSelected.el.classList.remove('selected');
      matchSelected={side,pairIdx,el};
      el.classList.add('selected');
      return;
    }
    // second click — right side
    const leftPair=matchSelected.pairIdx;
    const rightPair=pairIdx;
    // remove existing connection from this left item
    matchConnections=matchConnections.filter(c=>c.left!==leftPair);
    // remove existing connection to this right item
    matchConnections=matchConnections.filter(c=>c.right!==rightPair);
    matchConnections.push({left:leftPair,right:rightPair});
    matchSelected.el.classList.remove('selected');
    matchSelected.el.classList.add('connected');
    el.classList.add('connected');
    matchSelected=null;
    drawLines();
  }
}

function getItemEl(side,pairIdx){
  const col=document.getElementById(side==='left'?'matchLeft':'matchRight');
  return [...col.querySelectorAll('.match-item')].find(e=>parseInt(e.dataset.pair)===pairIdx);
}

function getDotPos(el,side){
  const wrap=document.getElementById('matchWrap');
  const wRect=wrap.getBoundingClientRect();
  const eRect=el.getBoundingClientRect();
  const dot=el.querySelector('.match-dot');
  const dRect=dot.getBoundingClientRect();
  return{
    x:dRect.left+dRect.width/2-wRect.left,
    y:dRect.top+dRect.height/2-wRect.top
  };
}

function drawLines(results){
  const svg=document.getElementById('matchSvg');
  const wrap=document.getElementById('matchWrap');
  svg.setAttribute('viewBox',`0 0 ${wrap.offsetWidth} ${wrap.offsetHeight}`);
  svg.innerHTML='';
  matchConnections.forEach(c=>{
    const lEl=getItemEl('left',c.left);
    const rEl=getItemEl('right',c.right);
    if(!lEl||!rEl) return;
    const p1=getDotPos(lEl,'left');
    const p2=getDotPos(rEl,'right');
    const mx=(p1.x+p2.x)/2;
    let color='#0078d4';
    if(results){
      color=c.left===c.right?'#22c55e':'#dc3545';
    }
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',`M${p1.x},${p1.y} C${mx},${p1.y} ${mx},${p2.y} ${p2.x},${p2.y}`);
    path.setAttribute('stroke',color);
    path.setAttribute('stroke-width','2.5');
    path.setAttribute('fill','none');
    path.setAttribute('stroke-linecap','round');
    svg.appendChild(path);
  });
}

function checkMatch(){
  if(matchConnections.length<matchPairs.length){
    document.getElementById('matchMsg').textContent='⚠️ Соедините все термины с определениями!';
    document.getElementById('matchMsg').style.color='#f59e0b';
    return;
  }
  matchChecked=true;
  let correct=0;
  matchConnections.forEach(c=>{
    const lEl=getItemEl('left',c.left);
    const rEl=getItemEl('right',c.right);
    const ok=c.left===c.right;
    if(ok){correct++;lEl.classList.add('correct');rEl.classList.add('correct');}
    else{lEl.classList.add('wrong');rEl.classList.add('wrong');}
  });
  drawLines(true);
  const pct=Math.round(correct/matchPairs.length*100);
  const msg=document.getElementById('matchMsg');
  msg.textContent=`${correct} из ${matchPairs.length} верно (${pct}%). ${pct===100?'🏆 Отлично!':pct>=50?'Неплохо, попробуйте ещё раз!':'Повторите термины и попробуйте снова.'}`;
  msg.style.color=pct===100?'#22c55e':pct>=50?'#f59e0b':'#dc3545';
  if(pct===100) setTimeout(launchConfetti,300);
}

// Redraw lines on resize
window.addEventListener('resize',()=>{ if(matchConnections.length) drawLines(matchChecked?true:undefined); });

// ── Blitz Quiz ─────────────────────────────────────────
const BLITZ_POOL=[
  {q:'Как называется управляющий блок WeDo 2.0?',a:'СмартХаб',w:['Контроллер','Микроблок','Хаб-модуль']},
  {q:'Сколько положений распознаёт датчик наклона?',a:'6',w:['4','8','2']},
  {q:'Какой диапазон измерения у датчика движения?',a:'0–10 см',w:['0–30 см','0–5 см','0–50 см']},
  {q:'Что такое передаточное число?',a:'i = Z₂ / Z₁',w:['i = Z₁ × Z₂','i = Z₁ / Z₂','i = Z₁ + Z₂']},
  {q:'Какая передача обладает свойством самоторможения?',a:'Червячная',w:['Ременная','Зубчатая','Цепная']},
  {q:'Что такое алгоритм?',a:'Последовательность команд для решения задачи',w:['Язык программирования','Тип датчика','Вид передачи']},
  {q:'Какой протокол связи использует WeDo 2.0?',a:'Bluetooth LE',w:['Wi-Fi','USB','Infrared']},
  {q:'Как называется нежелательный зазор в соединениях?',a:'Люфт',w:['Зазор','Допуск','Смещение']},
  {q:'Что такое цикл в программировании?',a:'Блок для повторения действий',w:['Условие','Переменная','Функция']},
  {q:'Для чего нужны конические шестерни?',a:'Передают вращение под углом 90°',w:['Увеличивают скорость','Уменьшают трение','Хранят энергию']},
  {q:'Что такое центр масс?',a:'Точка сосредоточения массы конструкции',w:['Центр детали','Ось вращения','Точка опоры']},
  {q:'Сколько деталей в основном наборе WeDo 2.0?',a:'Более 280',w:['Более 100','Более 500','Ровно 200']},
  {q:'В каком году вышел WeDo 2.0?',a:'2016',w:['2009','2012','2020']},
  {q:'Что такое ременная передача?',a:'Передаёт вращение через резиновый ремень',w:['Передаёт через шестерни','Передаёт через цепь','Передаёт через вал']},
];

let bzDeck=[], bzIndex=0, bzScore=0, bzTimer=null, bzSeconds=0, bzAnswered=false;

function initBlitz(){
  clearInterval(bzTimer);
  bzDeck=shuffle(BLITZ_POOL).slice(0,10);
  bzIndex=0; bzScore=0; bzAnswered=false;
  document.getElementById('bz-done').style.display='none';
  document.getElementById('bz-game').style.display='block';
  document.getElementById('bz-score').textContent='0';
  showBlitzQ();
}

function showBlitzQ(){
  if(bzIndex>=bzDeck.length){endBlitz();return;}
  bzAnswered=false;
  const item=bzDeck[bzIndex];
  document.getElementById('bz-question').textContent=item.q;
  document.getElementById('bz-qnum').textContent=bzIndex+1;
  document.getElementById('bz-prog').style.width=((bzIndex/bzDeck.length)*100)+'%';
  const opts=shuffle([item.a,...item.w]);
  const cont=document.getElementById('bz-options');
  cont.innerHTML='';
  opts.forEach(o=>{
    const btn=document.createElement('button');
    btn.className='btn secondary';
    btn.style.cssText='width:100%;text-align:left;border-radius:14px;padding:12px 16px;font-size:.92rem;';
    btn.textContent=o;
    btn.onclick=()=>bzAnswer(o===item.a,btn,cont,item.a);
    cont.appendChild(btn);
  });
  bzSeconds=15;
  document.getElementById('bz-timer').textContent=bzSeconds;
  document.getElementById('bz-timer').style.color='#f59e0b';
  clearInterval(bzTimer);
  bzTimer=setInterval(()=>{
    bzSeconds--;
    document.getElementById('bz-timer').textContent=bzSeconds;
    if(bzSeconds<=5) document.getElementById('bz-timer').style.color='#dc3545';
    if(bzSeconds<=0){clearInterval(bzTimer);if(!bzAnswered)bzAnswer(false,null,cont,item.a);}
  },1000);
}

function bzAnswer(correct,btn,cont,rightAnswer){
  if(bzAnswered) return;
  bzAnswered=true;
  clearInterval(bzTimer);
  if(correct){bzScore++;document.getElementById('bz-score').textContent=bzScore;}
  [...cont.querySelectorAll('button')].forEach(b=>{
    if(b.textContent===rightAnswer){b.style.background='#d4edda';b.style.borderColor='#28a745';b.style.color='#155724';}
    else if(b===btn){b.style.background='#f8d7da';b.style.borderColor='#dc3545';b.style.color='#721c24';}
    b.disabled=true;
  });
  bzIndex++;
  setTimeout(showBlitzQ,1200);
}

function endBlitz(){
  clearInterval(bzTimer);
  document.getElementById('bz-game').style.display='none';
  document.getElementById('bz-done').style.display='block';
  document.getElementById('bz-prog').style.width='100%';
  const pct=Math.round(bzScore/bzDeck.length*100);
  document.getElementById('bz-done-msg').textContent=
    `Результат: ${bzScore} из ${bzDeck.length} (${pct}%). ${pct===100?'Идеально! 🏆':pct>=70?'Отличный результат!':'Повторите материал и попробуйте снова.'}`;
  if(pct===100) setTimeout(launchConfetti,300);
}

// ── Fill the Word ──────────────────────────────────────
const FW_POOL=[
  {s:'___ — это управляющий блок, «мозг» робота WeDo 2.0.',a:'СмартХаб',w:['Мотор','Датчик','Шестерня']},
  {s:'Датчик ___ измеряет расстояние от 0 до 10 сантиметров.',a:'движения',w:['наклона','скорости','давления']},
  {s:'Передаточное число вычисляется по формуле i = Z₂ / ___.',a:'Z₁',w:['Z₃','Z₀','Zn']},
  {s:'Червячная передача обладает свойством ___.',a:'самоторможения',w:['ускорения','вибрации','скольжения']},
  {s:'___ — это последовательность команд для решения задачи.',a:'Алгоритм',w:['Цикл','Условие','Переменная']},
  {s:'WeDo 2.0 использует беспроводную связь ___.',a:'Bluetooth LE',w:['Wi-Fi','ZigBee','NFC']},
  {s:'Нежелательный зазор в механических соединениях называется ___.',a:'люфт',w:['допуск','зазор','смещение']},
  {s:'Конические шестерни передают вращение под углом ___.',a:'90°',w:['45°','180°','60°']},
  {s:'Блок для повторения действий в программировании называется ___.',a:'цикл',w:['условие','функция','переменная']},
  {s:'Ременная передача передаёт вращение через резиновый ___.',a:'ремень',w:['вал','штифт','кронштейн']},
];

let fwDeck=[], fwIndex=0, fwCorrect=0, fwWrong=0;

function initFillWord(){
  fwDeck=shuffle(FW_POOL);
  fwIndex=0; fwCorrect=0; fwWrong=0;
  document.getElementById('fw-done').style.display='none';
  document.getElementById('fw-game').style.display='block';
  document.getElementById('fw-correct').textContent='0';
  document.getElementById('fw-wrong').textContent='0';
  showFWQuestion();
}

function showFWQuestion(){
  if(fwIndex>=fwDeck.length){endFillWord();return;}
  const item=fwDeck[fwIndex];
  document.getElementById('fw-left').textContent=fwDeck.length-fwIndex;
  document.getElementById('fw-prog').style.width=((fwIndex/fwDeck.length)*100)+'%';
  document.getElementById('fw-sentence').innerHTML=item.s.replace('___','<span style="display:inline-block;min-width:80px;border-bottom:2px solid var(--accent);color:var(--accent);font-weight:700;">___</span>');
  document.getElementById('fw-feedback').textContent='';
  const opts=shuffle([item.a,...item.w]);
  const cont=document.getElementById('fw-options');
  cont.innerHTML='';
  opts.forEach(o=>{
    const btn=document.createElement('button');
    btn.className='btn secondary';
    btn.style.cssText='border-radius:40px;padding:10px 22px;font-size:.95rem;';
    btn.textContent=o;
    btn.onclick=()=>fwAnswer(o===item.a,btn,cont,item.a,item.s);
    cont.appendChild(btn);
  });
}

function fwAnswer(correct,btn,cont,rightAnswer,sentence){
  [...cont.querySelectorAll('button')].forEach(b=>b.disabled=true);
  const fb=document.getElementById('fw-feedback');
  if(correct){
    fwCorrect++;
    btn.style.background='#d4edda';btn.style.borderColor='#28a745';btn.style.color='#155724';
    fb.textContent='✅ Верно!';fb.style.color='#155724';
  } else {
    fwWrong++;
    btn.style.background='#f8d7da';btn.style.borderColor='#dc3545';btn.style.color='#721c24';
    [...cont.querySelectorAll('button')].forEach(b=>{if(b.textContent===rightAnswer){b.style.background='#d4edda';b.style.borderColor='#28a745';b.style.color='#155724';}});
    fb.textContent=`❌ Неверно. Правильный ответ: «${rightAnswer}»`;fb.style.color='#721c24';
  }
  document.getElementById('fw-correct').textContent=fwCorrect;
  document.getElementById('fw-wrong').textContent=fwWrong;
  document.getElementById('fw-sentence').innerHTML=sentence.replace('___',`<strong style="color:${correct?'#155724':'#721c24'}">${rightAnswer}</strong>`);
  fwIndex++;
  setTimeout(showFWQuestion,1400);
}

function endFillWord(){
  document.getElementById('fw-game').style.display='none';
  document.getElementById('fw-done').style.display='block';
  document.getElementById('fw-prog').style.width='100%';
  const pct=Math.round(fwCorrect/fwDeck.length*100);
  document.getElementById('fw-done-msg').textContent=
    `Верно: ${fwCorrect} из ${fwDeck.length} (${pct}%). ${pct===100?'Превосходно! 🏆':pct>=70?'Хороший результат!':'Попробуйте ещё раз!'}`;
  if(pct===100) setTimeout(launchConfetti,300);
}

// ── Sorter ─────────────────────────────────────────────
const SORTER_POOL=[
  {
    label:'Алгоритм запуска мотора в WeDo 2.0:',
    steps:['Включить СмартХаб','Подключить мотор к порту','Открыть приложение WeDo','Создать программу с блоком «Мотор»','Нажать кнопку запуска']
  },
  {
    label:'Порядок сборки простой зубчатой передачи:',
    steps:['Выбрать ведущую шестерню','Закрепить ведущую шестерню на оси','Выбрать ведомую шестерню','Установить ведомую шестерню в зацепление','Проверить плавность хода']
  },
  {
    label:'Шаги создания нового проекта в WeDo:',
    steps:['Открыть приложение LEGO WeDo 2.0','Нажать «Новый проект»','Выбрать тип активности','Добавить блоки программы','Сохранить проект']
  },
  {
    label:'Алгоритм избегания препятствий:',
    steps:['Двигаться вперёд','Считать показания датчика движения','Если расстояние < 5 см — остановиться','Повернуть назад','Повернуть в сторону и продолжить движение']
  },
];

let sorterTask=null, sorterDragSrc=null;

function initSorter(){
  document.getElementById('sorter-msg').textContent='';
  sorterTask=SORTER_POOL[Math.floor(Math.random()*SORTER_POOL.length)];
  document.getElementById('sorter-task-label').textContent=sorterTask.label;
  const shuffled=shuffle([...sorterTask.steps]);
  renderSorterList(shuffled);
}

function renderSorterList(items){
  const list=document.getElementById('sorter-list');
  list.innerHTML='';
  items.forEach((text,i)=>{
    const item=document.createElement('div');
    item.className='match-item';
    item.draggable=true;
    item.dataset.idx=i;
    item.style.cssText='cursor:grab;display:flex;align-items:center;gap:12px;user-select:none;';
    item.innerHTML=`<span style="font-size:1.2rem;opacity:.4;">☰</span><span>${text}</span>`;
    item.addEventListener('dragstart',e=>{sorterDragSrc=item;item.style.opacity='.4';});
    item.addEventListener('dragend',e=>{item.style.opacity='1';});
    item.addEventListener('dragover',e=>{e.preventDefault();item.style.borderColor='var(--accent)';});
    item.addEventListener('dragleave',e=>{item.style.borderColor='';});
    item.addEventListener('drop',e=>{
      e.preventDefault();item.style.borderColor='';
      if(sorterDragSrc===item) return;
      const allItems=[...list.querySelectorAll('.match-item')];
      const fromIdx=allItems.indexOf(sorterDragSrc);
      const toIdx=allItems.indexOf(item);
      if(fromIdx<toIdx) list.insertBefore(sorterDragSrc,item.nextSibling);
      else list.insertBefore(sorterDragSrc,item);
    });
    list.appendChild(item);
  });
}

function checkSorter(){
  const list=document.getElementById('sorter-list');
  const items=[...list.querySelectorAll('.match-item')];
  const current=items.map(el=>el.querySelector('span:last-child').textContent);
  let correct=0;
  items.forEach((el,i)=>{
    const isRight=current[i]===sorterTask.steps[i];
    el.style.borderColor=isRight?'#22c55e':'#dc3545';
    el.style.background=isRight?'#d4edda':'#f8d7da';
    if(isRight) correct++;
  });
  const msg=document.getElementById('sorter-msg');
  const pct=Math.round(correct/sorterTask.steps.length*100);
  msg.textContent=`${correct} из ${sorterTask.steps.length} на своём месте (${pct}%). ${pct===100?'🏆 Идеально!':'Попробуйте ещё раз!'}`;
  msg.style.color=pct===100?'#22c55e':pct>=60?'#f59e0b':'#dc3545';
  if(pct===100) setTimeout(launchConfetti,300);
}

// ── Odd One Out ────────────────────────────────────────
const OO_POOL=[
  {cat:'Датчики WeDo 2.0',items:['Датчик движения','Датчик наклона','Датчик цвета','Мотор'],odd:'Мотор',why:'Мотор — исполнительное устройство, а не датчик'},
  {cat:'Виды передач',items:['Зубчатая','Ременная','Червячная','Алгоритм'],odd:'Алгоритм',why:'Алгоритм — понятие из программирования, не механика'},
  {cat:'Компоненты набора WeDo 2.0',items:['СмартХаб','Мотор','Датчик наклона','Паяльник'],odd:'Паяльник',why:'Паяльник не входит в набор WeDo 2.0'},
  {cat:'Блоки программирования',items:['Цикл','Условие','Переменная','Шестерня'],odd:'Шестерня',why:'Шестерня — механическая деталь, не блок программы'},
  {cat:'Беспроводные протоколы',items:['Bluetooth LE','Wi-Fi','ZigBee','Люфт'],odd:'Люфт',why:'Люфт — механический термин, не протокол связи'},
  {cat:'Части робота',items:['Корпус','Привод','Датчик','Алгоритм'],odd:'Алгоритм',why:'Алгоритм — программная сущность, не физическая часть'},
  {cat:'Типы шестерён',items:['Прямозубая','Коническая','Червячная','Ременная'],odd:'Ременная',why:'Ременная — это тип передачи, а не шестерня'},
  {cat:'Применение роботов',items:['Медицина','Космос','Промышленность','Люфт'],odd:'Люфт',why:'Люфт — технический термин, не сфера применения'},
  {cat:'Элементы алгоритма',items:['Начало','Действие','Условие','Мотор'],odd:'Мотор',why:'Мотор — физическое устройство, не элемент алгоритма'},
  {cat:'Характеристики СмартХаба',items:['Bluetooth LE','Порты для датчиков','Кнопка включения','Зубья шестерни'],odd:'Зубья шестерни',why:'Зубья шестерни — часть механики, не характеристика хаба'},
];

let ooDeck=[], ooIndex=0, ooScore=0, ooStreak=0, ooTotal=0;

function initOddOne(){
  ooDeck=shuffle(OO_POOL).slice(0,8);
  ooIndex=0; ooScore=0; ooStreak=0; ooTotal=0;
  document.getElementById('oo-done').style.display='none';
  document.getElementById('oo-game').style.display='block';
  document.getElementById('oo-score').textContent='0';
  document.getElementById('oo-total').textContent='0';
  document.getElementById('oo-streak').textContent='0';
  showOOQuestion();
}

function showOOQuestion(){
  if(ooIndex>=ooDeck.length){endOddOne();return;}
  const item=ooDeck[ooIndex];
  document.getElementById('oo-category').textContent=item.cat;
  document.getElementById('oo-hint').textContent='Найди лишнее слово:';
  document.getElementById('oo-feedback').textContent='';
  const opts=shuffle([...item.items]);
  const cont=document.getElementById('oo-options');
  cont.innerHTML='';
  opts.forEach(o=>{
    const btn=document.createElement('button');
    btn.className='btn secondary';
    btn.style.cssText='width:100%;text-align:center;border-radius:14px;padding:14px;font-size:1rem;font-weight:600;';
    btn.textContent=o;
    btn.onclick=()=>ooAnswer(o===item.odd,btn,cont,item.odd,item.why);
    cont.appendChild(btn);
  });
}

function ooAnswer(correct,btn,cont,odd,why){
  [...cont.querySelectorAll('button')].forEach(b=>b.disabled=true);
  ooTotal++;
  const fb=document.getElementById('oo-feedback');
  if(correct){
    ooScore++; ooStreak++;
    btn.style.background='#d4edda';btn.style.borderColor='#28a745';btn.style.color='#155724';
    fb.innerHTML=`✅ Верно! <span style="font-weight:400;font-size:.88rem;">${why}</span>`;
    fb.style.color='#155724';
  } else {
    ooStreak=0;
    btn.style.background='#f8d7da';btn.style.borderColor='#dc3545';btn.style.color='#721c24';
    [...cont.querySelectorAll('button')].forEach(b=>{if(b.textContent===odd){b.style.background='#d4edda';b.style.borderColor='#28a745';b.style.color='#155724';}});
    fb.innerHTML=`❌ Лишнее: «${odd}». <span style="font-weight:400;font-size:.88rem;">${why}</span>`;
    fb.style.color='#721c24';
  }
  document.getElementById('oo-score').textContent=ooScore;
  document.getElementById('oo-total').textContent=ooTotal;
  document.getElementById('oo-streak').textContent=ooStreak;
  ooIndex++;
  setTimeout(showOOQuestion,1600);
}

function endOddOne(){
  document.getElementById('oo-game').style.display='none';
  document.getElementById('oo-done').style.display='block';
  const pct=Math.round(ooScore/ooDeck.length*100);
  document.getElementById('oo-done-msg').textContent=
    `Верно: ${ooScore} из ${ooDeck.length} (${pct}%). ${pct===100?'Блестяще! 🏆':pct>=70?'Отличный результат!':'Повторите материал!'}`;
  if(pct===100) setTimeout(launchConfetti,300);
}

// ── Init new trainers on section open ──────────────────
const _origShow2=window.show;
window.show=function(id){
  _origShow2(id);
  if(id==='blitz' && bzDeck.length===0) initBlitz();
  if(id==='fillword' && fwDeck.length===0) initFillWord();
  if(id==='sorter' && !sorterTask) initSorter();
  if(id==='oddone' && ooDeck.length===0) initOddOne();
};

// ── Search ─────────────────────────────────────────────
const searchInput=document.getElementById('searchInput');
const searchResults=document.getElementById('searchResults');
let searchIndex=[];

// Build search index on load
function buildSearchIndex(){
  searchIndex=[];
  const sections=document.querySelectorAll('.section');
  sections.forEach(sec=>{
    const id=sec.id;
    const title=sec.querySelector('.section-title')?.textContent||'';
    const subs=sec.querySelectorAll('.sub');
    subs.forEach(sub=>{
      const subTitle=sub.querySelector('h4')?.textContent||'';
      const text=sub.textContent.replace(/\s+/g,' ').trim();
      if(text.length>20){
        searchIndex.push({id,title,subTitle,text});
      }
    });
    // Also index prac cards
    const pracs=sec.querySelectorAll('.prac-card');
    pracs.forEach(prac=>{
      const pracTitle=prac.querySelector('h2')?.textContent||'';
      const text=prac.textContent.replace(/\s+/g,' ').trim();
      if(text.length>20){
        searchIndex.push({id,title:pracTitle,subTitle:'',text});
      }
    });
  });
}

function performSearch(query){
  if(!query||query.length<2){
    searchResults.classList.remove('visible');
    return;
  }
  const q=query.toLowerCase();
  const results=[];
  searchIndex.forEach(item=>{
    const idx=item.text.toLowerCase().indexOf(q);
    if(idx!==-1){
      const start=Math.max(0,idx-40);
      const end=Math.min(item.text.length,idx+query.length+60);
      let snippet=item.text.substring(start,end);
      if(start>0) snippet='...'+snippet;
      if(end<item.text.length) snippet=snippet+'...';
      // Highlight query
      const re=new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')})`,`gi`);
      snippet=snippet.replace(re,'<span class="search-highlight">$1</span>');
      results.push({...item,snippet,relevance:1000-idx});
    }
  });
  results.sort((a,b)=>b.relevance-a.relevance);
  displayResults(results.slice(0,10),query);
}

function displayResults(results,query){
  if(results.length===0){
    searchResults.innerHTML='<div class="search-no-results">Ничего не найдено по запросу «'+query+'»</div>';
    searchResults.classList.add('visible');
    return;
  }
  let html=`<div class="search-stats">Найдено: ${results.length} ${results.length===1?'результат':results.length<5?'результата':'результатов'}</div>`;
  results.forEach(r=>{
    const displayTitle=r.subTitle?`${r.title} → ${r.subTitle}`:r.title;
    html+=`<div class="search-result-item" onclick="goToResult('${r.id}')">
      <div class="search-result-title">${displayTitle}</div>
      <div class="search-result-snippet">${r.snippet}</div>
    </div>`;
  });
  searchResults.innerHTML=html;
  searchResults.classList.add('visible');
}

function goToResult(sectionId){
  show(sectionId);
  searchResults.classList.remove('visible');
  searchInput.value='';
  searchInput.blur();
}

// Event listeners
searchInput.addEventListener('input',e=>performSearch(e.target.value));
searchInput.addEventListener('focus',()=>{if(searchInput.value.length>=2)performSearch(searchInput.value);});
document.addEventListener('click',e=>{
  if(!e.target.closest('.search-wrap')){
    searchResults.classList.remove('visible');
  }
});

// Build index after page load
setTimeout(buildSearchIndex,500);

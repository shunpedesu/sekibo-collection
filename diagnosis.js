const story = document.querySelector('#story');
const sound = document.querySelector('#sound');
const museum = document.querySelector('#museum');
let audio;
function chime(note) {
  if(!audio || sound.getAttribute('aria-pressed')!=='true') return;
  for(const ratio of [1,2.71,4.08]){
    const tone=audio.createOscillator();
    const gain=audio.createGain();
    tone.frequency.value=note*ratio;
    gain.gain.setValueAtTime(.075/ratio,audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+1.35/ratio);
    tone.connect(gain).connect(audio.destination);
    tone.start();
    tone.stop(audio.currentTime+1.4);
  }
}
sound.onclick=()=>{
  const enabled=sound.getAttribute('aria-pressed')!=='true';
  audio ??= new AudioContext();
  audio.resume();
  sound.setAttribute('aria-pressed',String(enabled));
  sound.textContent=enabled?'♪　音 ON':'♪　音 OFF';
  chime(392);
};
function add(tag,text,style=''){
  const element=document.createElement(tag);
  element.className=style;
  element.textContent=text;
  story.append(element);
  return element;
}
function action(text,callback,style=''){
  const button=add('button',text,style);
  button.onclick=callback;
  return button;
}

// 前半は日常、後半は直感。同じ軸を別の場面から二度ずつ見る。
const questions = [
  ['ぽっかり空いた日曜日。何をして過ごす？', ['家でどっしり腰を据える','近所の喫茶店でひと休み','気になる街を歩き回る','行けるところまで電車に乗る']],
  ['旅先で、もう一度見たい景色は？', ['夜更けの路地','雨に煙る山','朝もやの湖','光がはねる川面']],
  ['友だちが悩みを打ち明けてくれた。まず、どうする？', ['自分の意見をまっすぐ伝える','一緒に問題を整理する','似た経験をそっと話す','うなずきながら最後まで聞く']],
  ['小さなお店を開くなら、どんな店？', ['毎日ちがうものが並ぶ古道具屋','季節で変わる花屋','いつものパンが並ぶ店','ひとつの味を極めた専門店']],
  ['一日が終わって、ほっとする瞬間は？', ['ひとりで夜風に当たる','静かな部屋で本を開く','誰かとお茶を飲む','みんなで鍋を囲む']],
  ['川原で石をひとつ拾うなら？', ['ずっしり手に収まる石','少し幅のある平たい石','指に沿う細身の石','すっと長い、枝のような石']],
  ['展示室で足が止まるのは、どんな色？', ['墨のような深い色','落ち着いた灰色','淡い砂の色','光を返す白っぽい色']],
  ['石をくるりと回したとき、どこに目がいく？', ['鋭く切り替わる角','まっすぐな側面','緩やかな曲線','ころんと丸い先端']],
  ['指でなぞってみたいのは？', ['色も模様も次々に変わる石肌','ところどころにある斑点','同じ調子で続く細かな粒','ひと色に見える静かな面']],
  ['この一本を飾るなら、どの光の中に？', ['青い月明かり','涼しい木陰','夕暮れの窓辺','たき火のすぐそば']]
];
const axes = [
  ['腰を据えて楽しむ','遠くまで足を伸ばす','幅のある姿','すっと伸びた姿','端から端まで、幅が変わるところを追ってみよう。'],
  ['静かな陰影を味わう','光を見つける','深い色合い','明るい色合い','一周回して、明るい面と暗い面の境を探してみよう。'],
  ['輪郭をはっきりさせる','相手を包み込む','角のある輪郭','丸みのある輪郭','端からのぞくと、横から見た輪郭とどう違うかな。'],
  ['変化を面白がる','ひとつを極める','表情の変化','まとまりのある石肌','近づいたときに初めて見える模様を探してみよう。'],
  ['自分の時間を大切にする','ぬくもりを分け合う','涼しげな色','温かみのある色','ぐるっと背面まで回して、色の違いを探してみよう。']
];
const portraits = [
  ['休みの日に自分の居場所で深呼吸できるのが、あなたの強み。','知らない景色へ一歩踏み出すと、気持ちも動き始めるタイプです。'],
  ['薄暗い時間にしか見えない、景色の小さな変化を拾える人です。','ぱっと視界がひらける瞬間を、あとから何度も思い出せる人です。'],
  ['誰かが迷うとき、絡まった話の糸口を一緒に探せる人です。','友だちが自分の言葉を見つけるまで、そばにいられる人です。'],
  ['見慣れた場所に少しずつ新しいものを持ち込むのが得意そう。','いつものものを、いつも通りに届ける。その積み重ねを楽しめる人です。'],
  ['ひとりに戻れる時間が、明日の元気を少しずつ満たしてくれます。','一日の終わりに誰かと食卓を囲むと、肩の力がほどけるタイプです。']
];
const answers=[];
const exhibit=document.querySelector('#exhibit');
const preview=document.querySelector('#preview');
const guide=document.querySelector('#guide');
const counts=[catalog.length,85,69,54,41,30,21,14,9,5,3];
const imagePath=record=>'specimens/'+record.no+'.jpg';
function reference(record){
  if(record.no==='015') return '第79図11';
  return record.name.match(/第\d+図\d+/)?.[0] || record.no;
}
function title(record){
  const figure=reference(record);
  if(record.name.startsWith('Sekibo')) return record.name;
  if(record.no==='010') return '堂ノ前遺跡の石棒';
  if(record.no==='153') return '塩屋金清神社遺跡の石棒 №585';
  if(Number(record.no)<=21) return record.name.split('（飛騨')[0];
  return '石棒　'+figure;
}
function rank(pool){
  const scores=pool.map(record=>{
    let distance=0;
    answers.forEach((answer,i)=>{
      distance+=(record.traits[i%axes.length]-answer)**2;
    });
    return {record,distance};
  });
  scores.sort((a,b)=>a.distance-b.distance || a.record.no.localeCompare(b.record.no));
  return scores.map(item=>item.record);
}
function distinctRecords(ranked){
  const seen=new Set();
  return ranked.filter(record=>{
    const key=reference(record);
    if(seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
function openMuseum(record){
  document.querySelector('#object').textContent=title(record);
  document.querySelector('#look').textContent=[record.name,record.credit,'飛騨みやがわ考古民俗館・石棒クラブ　CC BY 4.0'].filter(Boolean).join('\n');
  document.querySelector('#source').href='https://sketchfab.com/3d-models/'+record.id;
  const frame=document.createElement('iframe');
  frame.title=title(record)+'｜石棒クラブ';
  frame.src='https://sketchfab.com/models/'+record.id+'/embed?autostart=1';
  frame.allow='autoplay; fullscreen';

  document.querySelector('#viewer').replaceChildren(frame);
  museum.showModal();
}
document.querySelector('#close').onclick=()=>museum.close();
museum.onclose=()=>document.querySelector('#viewer').replaceChildren();
const field=document.querySelector('#field');
const tiles=new Map();
function layoutField(){
  const total=tiles.size;
  if(!total) return;
  const width=field.clientWidth;
  const height=field.clientHeight;
  let columns=1;
  let size=0;
  for(let n=1;n<=total;n++){
    const cell=Math.min(width/n,height/Math.ceil(total/n));
    if(cell>size){
      size=cell;
      columns=n;
    }
  }
  const rows=Math.ceil(total/columns);
  // Center short rows and keep the scanner's order as the field contracts.
  const ordered=[...tiles].sort(([a],[b])=>a.localeCompare(b));
  let index=0;
  for(let row=0;row<rows;row++){
    const length=Math.round(total*(row+1)/rows)-index;
    for(let col=0;col<length;col++){
      const tile=ordered[index++][1];
      const x=width/2+(col-length/2)*size;
      const y=height/2+(row-rows/2)*size;
      tile.style.width=size+'px';
      tile.style.height=size+'px';
      tile.style.transform='translate('+x+'px,'+y+'px)';
    }
  }
}
new ResizeObserver(layoutField).observe(field);
function displayField(records){
  const keep=new Set(records.map(item=>item.no));
  for(const [no,tile] of tiles){
    if(keep.has(no)) continue;
    tiles.delete(no);
    tile.inert=true;
    if(reduced) tile.remove();
    else {
      const fade=tile.animate([{opacity:1,scale:1},{opacity:0,scale:.1}],{duration:320,fill:'forwards'});
      fade.onfinish=()=>tile.remove();
    }
  }
  for(const record of records){
    if(tiles.has(record.no)) continue;
    const tile=document.createElement('button');
    tile.setAttribute('aria-label','No.'+record.no+' '+title(record)+'を3Dで見る');
    const image=new Image();
    image.src=imagePath(record);
    image.alt='';
    tile.append(image);
    tile.onclick=()=>openMuseum(record);
    tiles.set(record.no,tile);
    field.append(tile);
    if(!reduced) image.animate([{opacity:0,scale:.2},{opacity:1,scale:1}],{duration:520});
  }
  layoutField();
  guide.textContent='石棒をタップして3Dで観察';
}
function display(record){
  preview.src=imagePath(record);
  preview.alt=record.name;
  guide.textContent='No.'+record.no+'　'+title(record);
  exhibit.onclick=()=>openMuseum(record);
  if(!reduced) preview.animate([{opacity:.25,transform:'scale(.82)'},{opacity:1,transform:'scale(1)'}],{duration:550,easing:'ease-out'});
}
function result(ranked){
  const [winner,...others]=ranked;
  display(winner);
  const matches=axes.map((axis,i)=>{
    const value=winner.traits[i];
    const direction=value>=1.5?1:0;
    const fit=Math.abs(value-answers[i+5]);
    return {axis,i,direction,fit};
  }).sort((a,b)=>a.fit-b.fit);
  const [first,second]=matches;
  const personal=matches.slice().sort((a,b)=>Math.abs(answers[b.i]-1.5)-Math.abs(answers[a.i]-1.5));
  const [main,extra]=personal;
  const side=Number(answers[main.i]>=2);
  add('div','あなたと響き合う一本　/　No.'+winner.no,'kicker');
  add('h2',main.axis[side]+'人');
  add('p','「'+questions[main.i][1][answers[main.i]]+'」を選んだあなた。'+portraits[main.i][side]+portraits[extra.i][Number(answers[extra.i]>=2)]);
  add('h2',title(winner));
  add('p','「'+questions[first.i+5][1][answers[first.i+5]]+'」に惹かれたあなたに選んだのは、この一本。見どころは'+first.axis[2+first.direction]+'と'+second.axis[2+second.direction]+'。'+first.axis[4]);
  add('p',winner.name,'detail');
  action('この石棒を3Dで観察する',()=>openMuseum(winner),'primary');
  add('p','ほかにも響き合った石棒','detail');
  others.forEach((record,i)=>{
    const button=action((i+2)+'位　'+title(record)+'　↗',()=>openMuseum(record),'alternative');
    const image=new Image();
    image.alt='No.'+record.no;
    image.src=imagePath(record);
    button.prepend(image);
  });
  action('もう一度診断する',restart);
}
const pools=[catalog];
function answerQuestion(value){
  const pool=pools[answers.length];
  answers.push(value);
  const step=answers.length;
  const ranked=rank(pool);
  // 最後の5件は同じ資料の別撮影をまとめ、最終3件を別々の資料にする。
  const eligible=step===questions.length-1?distinctRecords(ranked):ranked;
  pools.push(eligible.slice(0,counts[step]));
  show();
}
function restart(){
  answers.length=0;
  pools.length=1;
  show(true);
}
const skip=document.querySelector('#skip');
const discovery=document.querySelector('#discovery');
let beatTimer;
let revealTimer;
let finishTimer;
function heartbeat(){
  if(!finale) return;
  const elapsed=(performance.now()-finale.start)/1000;
  if(elapsed>2.75) return;
  if(audio && sound.getAttribute('aria-pressed')==='true'){
    const note=audio.createOscillator();
    const volume=audio.createGain();
    const now=audio.currentTime;
    note.frequency.setValueAtTime(135,now);
    note.frequency.exponentialRampToValueAtTime(45,now+.25);
    volume.gain.setValueAtTime(.001,now);
    volume.gain.exponentialRampToValueAtTime(.22,now+.02);
    volume.gain.exponentialRampToValueAtTime(.001,now+.26);
    note.connect(volume).connect(audio.destination);
    note.start();
    note.stop(now+.27);
  }
  beatTimer=setTimeout(heartbeat,680-elapsed*166);
}
function finishReveal(){
  if(!finale) return;
  clearTimeout(beatTimer);
  clearTimeout(revealTimer);
  clearTimeout(finishTimer);
  finale=null;
  document.body.classList.remove('falling','discovered');
  document.querySelector('main').inert=false;
  show(false,true);
  exhibit.focus({preventScroll:true});
}
function startReveal(){
  if(reduced) return show(false,true);
  if(finale) return;
  const bounds=scene.getBoundingClientRect();
  const stones=[...tiles.values()].map(tile=>{
    const image=tile.querySelector('img');
    const rect=image.getBoundingClientRect();
    return {image,size:rect.width,x:rect.left+rect.width/2-bounds.left-bounds.width/2,
      y:rect.top+rect.height/2-bounds.top-bounds.height*.47};
  });
  const winner=pools.at(-1)[0];
  discovery.querySelector('img').src=imagePath(winner);
  discovery.querySelector('strong').textContent=title(winner);
  finale={stones,start:performance.now()};
  document.body.classList.add('falling');
  document.querySelector('main').inert=true;
  skip.focus({preventScroll:true});
  heartbeat();
  revealTimer=setTimeout(()=>{
    document.body.classList.add('discovered');
    chime(196);
    chime(294);
    chime(493);
  },3420);
  finishTimer=setTimeout(finishReveal,5500);
}
skip.onclick=finishReveal;
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && finale) finishReveal();
});
function show(intro=false,reveal=false){
  const step=answers.length;
  const done=step===questions.length;
  document.body.dataset.page=intro?'intro':reveal?'result':'play';
  story.replaceChildren();
  pulse=performance.now();
  const candidates=pools[step];
  targetDepth=reveal ? .26 : step/questions.length;
  remaining=candidates.length;
  if(!reveal) displayField(candidates);
  if(reduced) drawSky(0,0);
  if(intro){
    add('div','SEKIBO  /  DISCOVERY','kicker');
    add('h1','石棒診断');
    add('p','あなたは、どんな石棒？\n日常の選択と、石に惹かれる直感。\n10の質問で、あなたに似た一本を探します。','lead');
    action('石棒診断をはじめる',()=>show(),'primary');
    add('p','石棒スキャナー収録の3D記録 '+catalog.length+'件から　約2分','detail');
  }else if(reveal){
    result(candidates);
    if(reduced) chime(659);
  }else if(done){
    add('div',catalog.length+'件から残った3件','kicker');
    add('h2','あなたと響き合うのは？');
    action('運命の一本を見届ける',startReveal,'primary');
  }else{
    add('div','Q '+String(step+1).padStart(2,'0')+' / 10　　候補 '+remaining+'件','kicker');
    add('h2',questions[step][0],'question');
    questions[step][1].forEach((_,position)=>{
      const value=(position+step)%4;
      const button=action(questions[step][1][value],()=>answerQuestion(value),'answer');
      button.dataset.letter='ABCD'[position];
    });
  }
  if(!intro) action(step?'‹　ひとつ戻る':'‹　タイトルに戻る',()=>{
    if(reveal) return show();
    if(step){
      answers.pop();
      pools.pop();
    }
    show(step===0);
  },'back');
  if(!reduced) story.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:370,easing:'ease-out'});
  if(!reveal) chime([196,220,247,294,330,392,440,494,587,659,784][step]);
  window.scrollTo(0,0);
}
show(true);

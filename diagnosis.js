const records = [
  ['8d4fbf92d8f64b368515224906ac2f6e','石棒原石','余白を見つける人','形が決まる前に、いくつもの行き先が見える。何になるか分からない時間を、もう少し楽しめる人。','端から端まで目でたどってみて。あなたなら、どの線を残す？'],
  ['a2bfa2c8aeb14b7b9e0a91b52230d038','石棒剥離','最初の一手を刻む人','ひとつ欠けると、新しい面が現れる。小さなきっかけから景色を変えるのが得意な人。','剥離は、石を打ち欠く工程。平らな面と面が出会う境目を探そう。'],
  ['13c4db052fea49c0842d990603be7d37','石棒敲打','手の記憶を拾う人','指先に伝わる小さな違いが気になる。出来上がったものの向こうに、誰かが過ごした時間を見つける人。','敲打（こうだ）は、石をたたいて形を整える工程。近づいて表面の小さなくぼみを探そう。'],
  ['ea510ce736104fbbb5f63a47f235a4a3','石棒研磨','静かに磨き続ける人','何度も同じところを通るうちに、少しずつ手ざわりが変わる。そのわずかな変化を喜べる人。','塩屋金清神社遺跡の資料。角度を変えて、磨いた面がどこまで続くか追ってみよう。'],
  ['40c58a6b134744b0af5113741ce6b9b5','大型石棒（敲打）','大きな夢をたたく人','遠くに思い描く形があるから、一打ずつ進んでいける。手のひらの仕事と、大きな景色を行き来する人。','全体を眺めてから、表面の一点に寄ってみよう。この広さをたたく時間を想像してみて。'],
  ['65b59a9d43e84d1ab389bc1ca902d1fc','大型石棒（研磨）','輪郭を描く人','細かなところを整えたら、一歩引いて眺めたくなる。全体がすっとひとつにまとまる瞬間を知っている人。','横向きにしてから、端の方へ回り込もう。磨かれた面と全体の曲線を見比べてみて。']
];
const story = document.querySelector('#story');
const sound = document.querySelector('#sound');
const museum = document.querySelector('#museum');
let audio;
let stage = 0;
let light = -.75;
let rhythm = 0;
let process = 0;
let perspective = 0;
let hits = [];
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
function slider(title,values,index,change){
  const label=add('label','');
  label.htmlFor='control';
  const input=add('input','');
  input.type='range';
  input.id='control';
  input.min=0;
  input.max=values.length-1;
  input.value=index;
  input.oninput=()=>{
    const value=Number(input.value);
    label.textContent=title+'　'+values[value];
    input.setAttribute('aria-valuetext',values[value]);
    change(value);
  };
  input.oninput();
}
function tap(){
  if(stage!==2 || hits.length>=4) return;
  hits.push(performance.now());
  resonate(true);
  if(navigator.vibrate) navigator.vibrate(15);
  chime([185,220,277,370][hits.length-1]);
  goal.finish=.13+hits.length*.12;
  document.querySelector('#strike').textContent='◆ '.repeat(hits.length)+'◇ '.repeat(4-hits.length);
  if(hits.length===4){
    rhythm=hits[3]-hits[0]<1500?1:0;
    document.querySelector('#strike').disabled=true;
    const next=action('この響きで進む',()=>show(3),'primary');
    story.insertBefore(next,story.querySelector('.back'));
  }
}
function resultIndex(){
  // 工程を軸に、光・打つ速さ・見る距離で近い資料を選ぶ。
  const close=perspective===0;
  const side=Math.abs(light)>.6;
  const scores=[
    Number(process===0)*5 + Number(!rhythm)+Number(!side),
    Number(process===0)*3 + rhythm*2 + Number(side),
    Number(process===1)*4 + Number(close)*2 + Number(side),
    Number(process===2)*4 + Number(close)*2 + Number(!side),
    Number(process===1)*4 + Number(!close)*2 + rhythm,
    Number(process===2)*4 + Number(!close)*2 + Number(!rhythm)
  ];
  return scores.indexOf(Math.max(...scores));
}
function openMuseum(record){
  const [id,title,,,tip]=record;
  document.querySelector('#object').textContent=title;
  document.querySelector('#look').textContent=tip;
  document.querySelector('#source').href='https://sketchfab.com/3d-models/'+id;
  const frame=document.createElement('iframe');
  frame.title=title+'｜石棒クラブ';
  frame.src='https://sketchfab.com/models/'+id+'/embed';
  frame.allowFullscreen=true;
  document.querySelector('#viewer').replaceChildren(frame);
  museum.showModal();
}
document.querySelector('#close').onclick=()=>museum.close();
museum.onclose=()=>document.querySelector('#viewer').replaceChildren();
function show(page){
  stage=page;
  document.body.dataset.page=page===0?'intro':page===5?'result':'play';
  story.replaceChildren();
  surface.onclick=page===2?tap:null;
  document.querySelector('#guide').textContent=drawStone ? (page===2?'石をタップしてたたく':'↔　ドラッグで回す'):'簡易表示';
  Object.assign(goal,{pitch:.16,tilt:.29,zoom:1,light,finish:1});
  if(page===0){
    light=goal.light=-.75;
    process=0;
    perspective=0;
    touched=false;
    add('div','SEKIBO  /  RESONANCE','kicker');
    add('h1','石棒共鳴');
    add('p','縄文の石に、あなたの光を。\n手のリズムとまなざしから、\n響き合う一本を見つける。','lead');
    action('石を目覚めさせる',()=>show(1),'primary');
    add('p','石棒診断　・　全4章　約2分','detail');
  } else if(page===1){
    goal.finish=.05;
    add('div','01 / 04　　原石','kicker');
    add('h2','どの光で、石を見たい？');
    add('p','光を動かすと、石の起伏に影が生まれる。心が止まったところで、光を残そう。');
    slider('光の位置',['左の斜光','左寄り','正面','右寄り','右の斜光'],Math.round(light*2+2),i=>{
      light=goal.light=(i-2)*.5;
    });
    action('この光を残す',()=>show(2),'primary');
  } else if(page===2){
    hits=[];
    goal.finish=.13;
    add('div','02 / 04　　敲打（こうだ）','kicker');
    add('h2','あなたの間で、四打。');
    add('p','石をたたき、少しずつ形を整える。石か下の印に、好きな速さで4回触れてみよう。');
    action('◇ ◇ ◇ ◇',tap).id='strike';
    document.querySelector('#strike').setAttribute('aria-label','石をたたく');
  } else if(page===3){
    add('div','03 / 04　　手ざわり','kicker');
    add('h2','どの姿を、手元に残す？');
    add('p','つまみを左右に動かして、石が形を変えていく途中を見比べよう。');
    slider('工程',['原石のまま','たたいて整えた肌','磨き上げた面'],process,i=>{
      process=i;
      goal.finish=[.05,.62,1][i];
    });
    action('この姿を選ぶ',()=>show(4),'primary');
  } else if(page===4){
    goal.finish=[.05,.62,1][process];
    add('div','04 / 04　　まなざし','kicker');
    add('h2','最後に、どこを眺めたい？');
    add('p','見る距離を切り替えて、気になる方を選ぼう。');
    const choices=['近づいて、石肌の一粒まで','離れて、端から端まで'].map((option,i)=>action(option,()=>choose(i)));
    function choose(i){
      perspective=i;
      goal.zoom=i===0?2.25:.95;
      goal.tilt=i===0?.85:.28;
      choices.forEach((item,j)=>item.setAttribute('aria-pressed',String(i===j)));
    }
    choose(perspective);
    action('響き合う一本を見る',()=>show(5),'primary');
  } else {
    const index=resultIndex();
    const record=records[index];
    goal.finish=[.05,.28,.62,1,.62,1][index];
    goal.tilt=-.26;
    goal.yaw+=Math.PI;
    if(!reduced){
      surface.animate([
        {transform:'scale(1)',opacity:1},
        {transform:'scale(.28) rotate(-18deg)',opacity:.25,offset:.32},
        {transform:'scale(1.08)',filter:'brightness(2)',opacity:1,offset:.68},
        {transform:'scale(1)',filter:'brightness(1)'}
      ],{duration:1100,easing:'ease-in-out'});
    }
    add('div','RESONANCE　/　あなたの一本','kicker');
    add('h2',record[2]);
    add('p',record[3]);
    add('p',[Math.abs(light)>.6?'斜めの光':'正面寄りの光',rhythm?'軽快な四打':'ゆったりした四打',['原石','敲打','研磨'][process],perspective?'全体の輪郭':'石肌の粒'].join('　·　'),'detail');
    add('h2',record[1]);
    const clues=[
      '原石を選んだあなたに、手を加える前の一本を。',
      '原石を選び、斜めの光と速い四打を重ねたあなたに、石が動き出す最初の工程を。',
      'たたいた肌を選び、細部や一打の間に惹かれたあなたに。',
      '磨かれた面を近くで見たいあなたに。',
      'たたいて整えた姿を、少し離れて眺めたあなたに。',
      '磨いた姿を引いて眺めたあなたに、全体の線を追える一本を。'
    ];
    add('p',clues[index]+' '+record[4]);
    action('実資料を3Dで見る',()=>openMuseum(record),'primary');
    action('もう一度、石に触れる',()=>show(0));
  }
  if(page) action('‹　ひとつ戻る',()=>show(page-1),'back');
  if(!reduced) story.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:500,easing:'ease-out'});
  resonate();
  chime([196,220,247,294,330,440][page]);
  if(page===5) chime(659);
  window.scrollTo(0,0);
}
show(0);

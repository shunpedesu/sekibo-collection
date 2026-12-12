const specimens = [
  ['64b4fa034a8d4a3fb39a68a894889502', '堂ノ前遺跡の石棒', '静かに全体を眺める', 'まずは全体を一周して、角度ごとの輪郭を比べてみよう。', [3,1,1,0]],
  ['65b59a9d43e84d1ab389bc1ca902d1fc', '大型石棒（研磨）', '大きな形と磨いた面', '全体の形を眺めたあと、表面に寄ってみよう。', [1,3,0,1]],
  ['40c58a6b134744b0af5113741ce6b9b5', '大型石棒（敲打）', 'たたいて形を整えた面', '表面に寄って、細かい凹凸を探してみよう。', [0,1,3,1]],
  ['9b83bffafcdc40138231d64ebb6bbe0f', '塩屋金清神社遺跡の石棒（第79図14）', '角度を変えて発見する', '横から見たあと、端のほうにも回り込んでみよう。', [0,1,1,3]],
  ['ea510ce736104fbbb5f63a47f235a4a3', '石棒研磨（第79図11）', '表面をじっくり眺める', '磨かれたところを探しながら、ゆっくり一周してみよう。', [2,3,1,0]],
  ['4b085742bf21423585e2d12fa009bdda', '石棒研磨2', '近くと遠くから見比べる', '気になったところに近づいて、引いたときの印象と比べてみよう。', [1,0,2,3]],
];
const questions = [
  ['散歩の途中、足を止めたくなるのは？', ['ひっそりした木陰', '流れる水のなめらかな面', '手で積んだ跡のある石垣', '先の見えない脇道']],
  ['気になる道具を見つけたら、まずどこを見る？', ['全体のかたち', 'よく磨かれたところ', '作った跡が残るところ', 'ふだん見えない裏側']],
  ['展示室でつい長居するのは？', ['ぽつんと一つだけ置かれた展示', '堂々とした大きな展示', '作り方が想像できる展示', '思いがけない角度から見られる展示']],
  ['石棒を目の前に置けたら、何をしてみたい？', ['少し離れて静かに眺める', '輪郭や磨いた面を目でなぞる', '表面の細かな跡を探す', 'ぐるっと回して裏側まで見る']],
];
const $ = (id) => document.getElementById(id);
const answers = [];
const stones = specimens.map((_, i) => {
  const stone = document.createElement('li');
  stone.style.setProperty('--width', `${14 + i * 2}px`);
  stone.style.setProperty('--tilt', `${i * 5 - 12}deg`);
  stone.setAttribute('aria-hidden', 'true');
  $('tray').append(stone);
  return stone;
});
function rank() {
  return specimens.map((specimen, index) => ({
    index, score: answers.reduce((sum, answer, step) =>
      sum + specimen[4][answer] * (step === questions.length - 1 ? 2 : 1), 0),
  })).sort((a, b) => b.score - a.score || a.index - b.index);
}
function button(label, action, primary = false) {
  const item = document.createElement('button');
  item.type = 'button';
  item.textContent = label;
  if (primary) item.className = 'primary';
  item.addEventListener('click', action);
  $('content').append(item);
  return item;
}
function paragraph(text) {
  const p = document.createElement('p');
  p.textContent = text;
  $('content').append(p);
}
function show() {
  const step = answers.length;
  const ranked = rank();
  const count = [6, 5, 4, 3, 1][step];
  const visible = new Set(ranked.slice(0, count).map(({index}) => index));
  stones.forEach((stone, index) => stone.classList.toggle('buried', !visible.has(index)));
  $('remaining').textContent = `発掘候補 ${count}点`;
  $('content').replaceChildren();
  $('back').hidden = step === 0;
  $('progress').textContent = step < questions.length ? `${step + 1} / ${questions.length} 問` : 'あなたの一本';
  if (step < questions.length) {
    const [question, options] = questions[step];
    $('heading').textContent = question;
    options.forEach((option, index) => button(option, () => {
      answers.push(index);
      show();
    }));
  } else {
    const [id, name, affinity, tip, traits] = specimens[ranked[0].index];
    $('heading').textContent = name;
    const interest = answers.reduce((best, answer, index) =>
      traits[answer] >= traits[answers[best]] ? index : best, 0);
    paragraph(`「${questions[interest][1][answers[interest]]}」という答えから。${affinity}楽しみのある一本です。`);
    paragraph(tip);
    const launch = button('3Dで回して見る', () => {
      const viewer = document.createElement('iframe');
      viewer.title = `${name}の3Dモデル`;
      viewer.src = `https://sketchfab.com/models/${id}/embed`;
      viewer.allowFullscreen = true;
      launch.replaceWith(viewer);
      viewer.focus();
    }, true);
    const link = document.createElement('a');
    link.href = `https://sketchfab.com/3d-models/${id}`;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = '元の資料・クレジットを見る（Sketchfab） ↗';
    $('content').append(link);
    button('もう一度発掘する', () => {
      answers.length = 0;
      show();
    });
  }
  $('heading').focus();
}
$('remaining').textContent = '発掘候補 6点';
$('start').addEventListener('click', show);
$('back').addEventListener('click', () => {
  answers.pop();
  show();
});

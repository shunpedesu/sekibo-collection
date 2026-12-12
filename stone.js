const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sky = document.querySelector('#orbit');
const ink = sky.getContext('2d');
const tau = Math.PI * 2;
let pulse = -5000;
let remaining = 102;
const motes = Array.from({length:150}, () => [Math.random(), Math.random(), Math.random()]);
function drawSky(time, flash) {
  const {width:w,height:h} = sky;
  const size = Math.min(w,h);
  ink.clearRect(0,0,w,h);
  ink.save();
  ink.translate(w/2,h*.47);
  ink.scale(size,size);
  const glow = ink.createRadialGradient(0,0,0,0,0,.51);
  glow.addColorStop(0,'#7cebd85c');
  glow.addColorStop(1,'#5ee0cb00');
  ink.fillStyle = glow;
  ink.fillRect(-.51,-.51,1.02,1.02);
  for (const [x,y,z] of motes) {
    const py = ((y + time*.012*z)%1-.5)*h/size;
    ink.fillStyle = 'rgba(255,223,155,'+(.15+.65*z)+')';
    ink.fillRect((x-.5)*w/size,py,.001+.003*z,.001+.003*z);
  }
  ink.lineWidth = .0012;
  ink.rotate(time*.028);
  for (const radius of [.303,.38,.394,.451]) {
    ink.strokeStyle = radius===.38 ? '#efca8888' : '#b7dfc635';
    ink.beginPath();
    ink.arc(0,0,radius,0,tau);
    ink.stroke();
  }
  for(let i=0;i<catalog.length;i++) {
    ink.rotate(tau/catalog.length);
    ink.fillStyle = i<remaining ? '#ffdc95' : '#89bebe35';
    ink.fillRect(-.0009,.38,.0018,i<remaining ? .025 : .008);
    if(i%10===0) {
      ink.save();
      ink.translate(0,.424);
      ink.rotate(Math.PI/4);
      ink.fillRect(-.005,-.005,.01,.01);
      ink.restore();
    }
  }
  if(flash>0) {
    if(document.body.dataset.page==='result'){
      const distance=1-flash;
      for(const [angle,speed,weight] of motes.slice(0,80)){
        const radius=.07+distance*(.16+.42*speed);
        ink.fillStyle='rgba(255,215,143,'+flash+')';
        ink.fillRect(Math.cos(angle*tau)*radius,Math.sin(angle*tau)*radius+distance*distance*.15,.006*weight,.014*weight);
      }
    }
    ink.strokeStyle = 'rgba(254,219,148,'+flash+')';
    ink.lineWidth = .005*flash;
    ink.beginPath();
    ink.arc(0,0,.12+.48*(1-flash),0,tau);
    ink.stroke();
  }
  ink.restore();
}

new ResizeObserver(() => {
  const ratio=Math.min(devicePixelRatio,1.7);
  sky.width=Math.round(sky.clientWidth*ratio);
  sky.height=Math.round(sky.clientHeight*ratio);
  if(reduced) drawSky(0,0);
}).observe(sky);
let previous=0;
function animate(now){
  if(reduced) return;
  requestAnimationFrame(animate);
  if(now-previous<40) return;
  previous=now;
  drawSky(now/1000,Math.max(0,1-(now-pulse)/850));
}
requestAnimationFrame(animate);

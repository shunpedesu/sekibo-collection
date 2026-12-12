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
const space=document.querySelector('#space');
const ctx=space.getContext('2d');
const stars=Array.from({length:640},()=>({
  phase:Math.random(), angle:Math.random()*tau, weight:Math.random(), warm:Math.random()>.65
}));
const scene=document.querySelector('#scene');
let depth=0;
let targetDepth=0;
let travel=0;
let finale=null;
let centerX=0;
let centerY=0;
function resizeSpace(){
  const ratio=Math.min(devicePixelRatio,1.4);
  space.width=Math.round(innerWidth*ratio);
  space.height=Math.round(innerHeight*ratio);
  ctx.setTransform(ratio,0,0,ratio,0,0);
}
resizeSpace();
window.addEventListener('resize',resizeSpace);
const clamp=value=>Math.min(1,Math.max(0,value));
function smooth(value){
  const x=clamp(value);
  return x*x*(3-2*x);
}
function halo(radius,stops){
  const gradient=ctx.createRadialGradient(0,0,0,0,0,radius);
  for(const [position,color] of stops) gradient.addColorStop(position,color);
  ctx.fillStyle=gradient;
  ctx.fillRect(-radius,-radius,radius*2,radius*2);
}
function drawHole(radius){
  ctx.save();
  ctx.scale(radius,radius);
  ctx.rotate(-.24);
  halo(3.2,[[0,'#020104'],[.31,'#e89158'],[.35,'#e26b2e77'],[.49,'#51366955'],[1,'#12253800']]);
  ctx.save();
  ctx.scale(1,.23);
  ctx.globalCompositeOperation='lighter';
  halo(5,[[0,'#fff4ce'],[.29,'#ffab50cc'],[.57,'#e7652977'],[1,'#c4763200']]);
  for(let i=0;i<64;i++){
    const star=stars[i];
    const start=star.angle+travel*18/(1+star.phase*2);
    ctx.beginPath();
    ctx.arc(0,0,1+star.phase*3.8,start,start+.3+star.weight*2);
    ctx.strokeStyle=i%3?'#ffd59688':'#f0844766';
    ctx.lineWidth=.009+.03*star.weight;
    ctx.stroke();
  }
  ctx.restore();
  halo(1.25,[[0,'#000005'],[.77,'#000005'],[.79,'#331416'],[.8,'#fff7ce'],[.82,'#ffb74c'],[.9,'#ffa14450'],[1,'#ffa14400']]);
  ctx.scale(1,.15);
  halo(3.3,[[0,'#ffb46244'],[.28,'#ffda8599'],[.6,'#ff942c44'],[1,'#ff942c00']]);
  ctx.restore();
}
function drawSpace(now,dt){
  const w=innerWidth,h=innerHeight;
  const extent=Math.hypot(w,h);
  const unit=Math.min(w,h);
  const rect=scene.getBoundingClientRect();
  const t=finale?(now-finale.start)/1000:0;
  const approach=smooth(t/1.1);
  const surge=smooth(t/2.6);
  const dark=smooth((t-2.6)/.45);
  const birth=smooth((t-3.42)/.46);
  depth+=(targetDepth-depth)*(1-Math.exp(-dt*2));
  travel+=dt*(.021+.10*depth*depth+surge*.6);
  centerX=rect.left+rect.width/2;
  centerY=rect.top+rect.height*.47;
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle='rgba(0,1,11,'+(.26+depth*.57+approach*.16)+')';
  ctx.fillRect(0,0,w,h);
  ctx.save();
  ctx.translate(centerX+(w/2-centerX)*approach,centerY+(h/2-centerY)*approach);
  ctx.globalAlpha=1-dark;
  const radius=unit*(.047+depth*.135+approach*.048)*(1+.9*surge)*(1-dark);
  if(radius>0){
    ctx.save();
    ctx.globalAlpha*=(.18+.82*depth);
    drawHole(radius);
    ctx.restore();
    const twist=1+depth*3+surge*4;
    for(const star of stars){
      const u=(star.phase+travel)%1;
      const angle=star.angle+twist*u*u+travel;
      const distance=radius+extent*(1-u)**2;
      const tail=(.002+.012*depth+.055*surge)*(.2+star.weight);
      const end=angle-tail*(1+twist*u);
      const outer=distance+extent*tail*(1-u);
      ctx.globalAlpha=(1-dark)*(.18+.68*depth+surge*.14)*Math.sin(u*Math.PI)*star.weight;
      ctx.strokeStyle=star.warm?'#ffcd83':'#96e6f4';
      ctx.lineWidth=.6+star.weight*1.2;
      ctx.beginPath();
      ctx.moveTo(distance*Math.cos(angle),distance*Math.sin(angle));
      ctx.lineTo(outer*Math.cos(end),outer*Math.sin(end));
      ctx.stroke();
    }
  }
  ctx.restore();
  if(!finale) return;
  if(t<2.8){
    finale.stones.forEach(({image,x,y,size},i)=>{
      if(!image.naturalWidth) return;
      const progress=clamp((t-1.23-i*.32)/.84);
      const spin=t*t*2.5;
      const angle=Math.atan2(y,x)+spin;
      const distance=Math.hypot(x,y)*(1-approach)+unit*.33*approach;
      const r=distance*(1-progress**2);
      const diameter=(size*(1-approach)+unit*.29*approach)*(1-progress**2);
      if(diameter<1) return;
      ctx.save();
      ctx.translate(centerX+(w/2-centerX)*approach+r*Math.cos(angle),centerY+(h/2-centerY)*approach+r*Math.sin(angle));
      ctx.rotate(spin);
      ctx.beginPath();
      ctx.arc(0,0,diameter/2,0,tau);
      ctx.fillStyle='#ddd';
      ctx.fill();
      ctx.clip();
      const height=diameter*image.naturalHeight/image.naturalWidth;
      ctx.drawImage(image,-diameter/2,-height/2,diameter,height);
      ctx.restore();
    });
  }
  if(t>3.42){
    ctx.save();
    ctx.translate(w/2,h/2);
    const age=t-3.42;
    halo(unit*(.1+birth),[[0,'#fffae6'],[.25,'#ffbd6277'],[1,'#5acdae00']]);
    for(const star of stars){
      const r=unit*age*(.22+star.weight);
      ctx.strokeStyle=star.warm?'#ffd28e':'#c6ffff';
      ctx.globalAlpha=star.phase*(1-smooth(age/1.65));
      ctx.beginPath();
      ctx.moveTo(r*Math.cos(star.angle),r*Math.sin(star.angle));
      ctx.lineTo(r*1.14*Math.cos(star.angle),r*1.14*Math.sin(star.angle));
      ctx.stroke();
    }
    ctx.restore();
  }
}

let previous=0;
function animate(now){
  if(reduced) return;
  requestAnimationFrame(animate);
  if(now-previous<40) return;
  drawSpace(now,Math.min(.1,(now-previous)/1000));
  previous=now;
  if(finale) return;
  drawSky(now/1000,Math.max(0,1-(now-pulse)/850));
}
requestAnimationFrame(animate);

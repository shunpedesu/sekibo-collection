const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const surface = document.querySelector('#stone');
const sky = document.querySelector('#orbit');
const ink = sky.getContext('2d');
const tau = Math.PI * 2;
const view = {finish:1, light:-.75, zoom:1, yaw:0, pitch:.13, tilt:.29};
const goal = {...view};
let pulse = -5000;
let impact = false;
let touched = false;
let drag;
let lastFrame = 0;
const motes = Array.from({length:150}, () => [Math.random(), Math.random(), Math.random()]);
function resonate(strike = false) {
  impact = strike;
  pulse = performance.now();
}
function turn(x,y) {
  if(!touched && !reduced) goal.yaw += lastFrame*.00022;
  goal.yaw += x;
  goal.pitch = Math.max(-1.5, Math.min(1.5, goal.pitch + y));
  touched = true;
}
surface.onpointerdown = event => {
  surface.setPointerCapture(event.pointerId);
  drag = event;
};
surface.onpointermove = event => {
  if (drag?.pointerId !== event.pointerId) return;
  turn((event.clientX-drag.clientX)*.017, (drag.clientY-event.clientY)*.014);
  drag = event;
};
surface.onlostpointercapture = () => drag = null;
surface.onkeydown = event => {
  const delta = {ArrowLeft:[-.3,0],ArrowRight:[.3,0],ArrowUp:[0,.2],ArrowDown:[0,-.2]}[event.key];
  if (delta) {
    event.preventDefault();
    turn(...delta);
  }
};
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
  for(let i=0;i<120;i++) {
    ink.rotate(tau/120);
    ink.fillStyle = i%10 ? '#ebc17b70' : '#ffdc95';
    ink.fillRect(-.0009,.38,.0018,i%10?.007:.024);
    if(i%10===0) {
      ink.save();
      ink.translate(0,.424);
      ink.rotate(Math.PI/4);
      ink.fillRect(-.005,-.005,.01,.01);
      ink.restore();
    }
  }
  if(flash>0) {
    if(impact || document.body.dataset.page==='result'){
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
function renderer(gl) {
  const program = gl.createProgram();
  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
  }
  compile(gl.VERTEX_SHADER,`
    attribute vec2 uv;
    uniform vec3 angles;
    uniform vec2 scale;
    uniform float finish;
    varying vec3 pos, normal;
    varying vec2 tex;
    vec3 point(vec2 p){
      float a=p.x, y=p.y;
      float rough=.45*sin(5.*a+7.*y)+.25*cos(7.*a-12.*y)+.3*cos(3.*a+4.*y);
      float r=.192+.023*y+.009*sin(3.*a+5.*y);
      r+=.042*exp(-60.*(y-.77)*(y-.77));
      r-=.032*exp(-600.*(y-.602)*(y-.602));
      r-=.012*exp(-2600.*(y-.536)*(y-.536));
      r=mix(.274+.034*sin(4.*y)+.058*rough,r+.005*rough,finish);
      float end=max(0.,(abs(y)-.81)/.19);
      r*=sqrt(max(0.,1.-end*end));
      return vec3(r*cos(a)+.018*sin(y*4.),y,r*sin(a));
    }
    vec3 rotate(vec3 p){
      vec3 c=cos(angles),s=sin(angles);
      p.xz=mat2(c.x,s.x,-s.x,c.x)*p.xz;
      p.yz=mat2(c.y,s.y,-s.y,c.y)*p.yz;
      p.xy=mat2(c.z,s.z,-s.z,c.z)*p.xy;
      return p;
    }
    void main(){
      vec3 p=point(uv);
      vec3 dx=point(uv+vec2(.005,0))-point(uv-vec2(.005,0));
      vec3 dy=point(uv+vec2(0,.003))-point(uv-vec2(0,.003));
      normal=rotate(normalize(cross(dy,dx)));
      pos=rotate(p);
      tex=vec2(uv.x/6.283185,uv.y*.72);
      gl_Position=vec4(pos.xy*scale/(1.-pos.z*.19),-pos.z*.6,1.);
    }`);
  compile(gl.FRAGMENT_SHADER,`
    precision highp float;
    uniform sampler2D grain;
    uniform float light, flash, finish;
    varying vec3 pos, normal;
    varying vec2 tex;
    void main(){
      vec3 rock=texture2D(grain,tex).rgb;
      vec3 n=normalize(normal+(rock-.5)*mix(.86,.24,finish));
      vec3 l=normalize(vec3(light,.64,.54));
      float diffuse=max(0.,dot(n,l));
      float rim=pow(1.-max(0.,n.z),3.);
      float shine=pow(max(0.,dot(n,normalize(l+vec3(0,0,1)))),26.);
      float veins=texture2D(grain,tex*2.).g;
      vec3 base=mix(vec3(.19,.21,.20),vec3(.71,.65,.53),rock.r*.8+veins*.26);
      vec3 color=base*(vec3(.17,.29,.32)+vec3(1.45,1.26,.99)*diffuse);
      color+=vec3(.33,.82,.81)*max(0.,dot(n,vec3(-light,.28,-.45)))*.74;
      color+=rim*vec3(.66,.83,.78)*.45+shine*vec3(.35,.32,.26)*finish;
      color+=vec3(1.,.71,.35)*flash*exp(-26.*abs(pos.y-2.6*flash+1.3));
      gl_FragColor=vec4(color,1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const vertices = [];
  for(let row=0;row<160;row++) {
    for(let col=0;col<=96;col++) {
      for(const j of [row,row+1]) vertices.push(tau*col/96,j/80-1);
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  const uv = gl.getAttribLocation(program,'uv');
  gl.enableVertexAttribArray(uv);
  gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0);
  const pixels = new Uint8Array(512*512*4);
  for(let size=4;size<=512;size*=2) {
    const noise = Float32Array.from({length:size*size},()=>Math.random()-.5);
    const sample = (x,y) => noise[(y%size)*size+x%size];
    for(let y=0;y<512;y++) for(let x=0;x<512;x++) {
      const u=x*size/512,v=y*size/512,i=Math.floor(u),j=Math.floor(v);
      const a=u-i,b=v-j;
      const value=(1-b)*((1-a)*sample(i,j)+a*sample(i+1,j))+b*((1-a)*sample(i,j+1)+a*sample(i+1,j+1));
      const offset=(512*y+x)*4;
      pixels[offset]=Math.min(255,Math.max(0,(size===4?128:pixels[offset])+value*65));
      pixels[offset+1]=Math.random()*255;
      pixels[offset+2]=Math.random()*255;
      pixels[offset+3]=255;
    }
  }
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.enable(gl.DEPTH_TEST);
  const loc = name => gl.getUniformLocation(program,name);
  const uniforms = Object.fromEntries(['angles','scale','finish','light','flash'].map(name=>[name,loc(name)]));
  return (time,flash) => {
    const {width:w,height:h}=surface;
    const size=Math.min(w,h)*.78*view.zoom;
    gl.viewport(0,0,w,h);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(uniforms.angles,view.yaw+(touched?0:time*.22),view.pitch,view.tilt+(impact?.045*flash*Math.sin(flash*25):0));
    gl.uniform2f(uniforms.scale,size/w,size/h);
    gl.uniform1f(uniforms.finish,view.finish);
    gl.uniform1f(uniforms.light,view.light);
    gl.uniform1f(uniforms.flash,flash);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,vertices.length/2);
  };
}
let drawStone;
try {
  const gl = surface.getContext('webgl',{alpha:true,antialias:true});
  if(gl) drawStone=renderer(gl);
} catch(error) { console.error(error); }
if(!drawStone){
  surface.hidden=true;
  document.querySelector('#guide').textContent='簡易表示';
}
new ResizeObserver(() => {
  const ratio=Math.min(devicePixelRatio,1.7);
  for(const canvas of [surface,sky]){
    canvas.width=Math.round(sky.clientWidth*ratio);
    canvas.height=Math.round(sky.clientHeight*ratio);
  }
}).observe(sky);
function animate(now){
  requestAnimationFrame(animate);
  if(now-lastFrame<30) return;
  lastFrame=now;
  for(const key in view) view[key]+=(goal[key]-view[key])*(reduced?1:.18);
  const flash=reduced?0:Math.max(0,1-(now-pulse)/850);
  const time=reduced?0:now/1000;
  drawSky(time,flash);
  if(drawStone) drawStone(time,flash);
  else{
    ink.save();
    ink.translate(sky.width/2,sky.height/2);
    ink.rotate(-view.tilt);
    const unit=Math.min(sky.width,sky.height)*view.zoom;
    ink.scale(unit,unit);
    const fill=ink.createLinearGradient(-.09,0,.09,0);
    fill.addColorStop(0,'#26373a');
    fill.addColorStop(.5+view.light*.32,'#dfc394');
    fill.addColorStop(1,'#32474a');
    ink.fillStyle=fill;
    ink.beginPath();
    ink.roundRect(-.09,-.36,.18,.72,.08);
    ink.fill();
    ink.restore();
  }
}
requestAnimationFrame(animate);

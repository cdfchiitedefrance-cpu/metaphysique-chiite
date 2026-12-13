/* Métaphysique Chiite — effets communs à toutes les pages */
{
const $=s=>document.querySelector(s),root=document.documentElement;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE=matchMedia('(pointer:fine)').matches;

/* ---- fond WebGL : irisations vivantes ---- */
const cv=$('#bgl'),gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});
const mouse={x:.5,y:.5,tx:.5,ty:.5};
if(gl){
 const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
 const fs=`precision mediump float;uniform vec2 r;uniform float t;uniform vec3 bg;uniform float dk;uniform vec2 m;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
 float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
 void main(){vec2 uv=gl_FragCoord.xy/r.y;float T=t*.035;
  vec2 q=vec2(fbm(uv*1.2+T),fbm(uv*1.2-T+3.1));
  vec2 w=vec2(fbm(uv*1.5+q*1.7+vec2(T*1.4,-T)),fbm(uv*1.5+q*1.7+vec2(-T,T*1.2)+5.3));
  float f=fbm(uv*1.4+w*1.6);
  float hue=fract(f*1.5+uv.x*.1-T*.5);
  vec3 sp=.5+.5*cos(6.2831*(hue+vec3(0.,.33,.67)));
  float caus=pow(1.-abs(sin(f*16.+T*5.)),12.);
  float band=smoothstep(.45,.8,f);
  float d=distance(uv,m);float g=exp(-d*d*7.);
  float k=band*.5+caus*.5+g*.4;
  vec3 col=dk>.5?bg+sp*k*.34+vec3(caus*.05):mix(bg,sp,k*.19);
  float vig=smoothstep(1.4,.3,length(gl_FragCoord.xy/r-.5));
  col=dk>.5?col*mix(.65,1.,vig):col;
  gl_FragColor=vec4(col,1.);}`;
 const mk=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);return s};
 const pr=gl.createProgram();gl.attachShader(pr,mk(gl.VERTEX_SHADER,vs));gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
 if(gl.getProgramParameter(pr,gl.LINK_STATUS)){
  gl.useProgram(pr);
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const lp=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
  const U={r:gl.getUniformLocation(pr,'r'),t:gl.getUniformLocation(pr,'t'),bg:gl.getUniformLocation(pr,'bg'),dk:gl.getUniformLocation(pr,'dk'),m:gl.getUniformLocation(pr,'m')};
  const Q=.5;
  const size=()=>{cv.width=Math.max(2,Math.round(innerWidth*Q));cv.height=Math.max(2,Math.round(innerHeight*Q));gl.viewport(0,0,cv.width,cv.height)};
  const theme=()=>{const c=getComputedStyle(root).backgroundColor.match(/[\d.]+/g)||[251,251,255];const v=c.slice(0,3).map(x=>+x/255);gl.uniform3f(U.bg,v[0],v[1],v[2]);gl.uniform1f(U.dk,(v[0]+v[1]+v[2])/3<.5?1:0)};
  size();theme();addEventListener('resize',size);
  new MutationObserver(theme).observe(root,{attributes:true,attributeFilter:['data-theme']});
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change',theme);
  cv.style.background='none';
  const t0=performance.now();
  const frame=now=>{mouse.x+=(mouse.tx-mouse.x)*.05;mouse.y+=(mouse.ty-mouse.y)*.05;
   gl.uniform2f(U.r,cv.width,cv.height);gl.uniform1f(U.t,RM?20:(now-t0)/1000+20);gl.uniform2f(U.m,mouse.x*innerWidth/innerHeight,mouse.y);
   gl.drawArrays(gl.TRIANGLES,0,3);if(!RM)requestAnimationFrame(frame)};
  requestAnimationFrame(frame);
 }
}
addEventListener('pointermove',e=>{mouse.tx=e.clientX/innerWidth;mouse.ty=1-e.clientY/innerHeight},{passive:true});


/* ---- inclinaison 3D + reflet des cartes ---- */
const tilt=(sel,amt)=>{if(!FINE||RM)return;
 document.addEventListener('pointermove',e=>{const el=e.target.closest&&e.target.closest(sel);if(!el)return;const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  el.style.setProperty('--ry',((x-.5)*amt)+'deg');el.style.setProperty('--rx',((.5-y)*amt)+'deg');el.style.setProperty('--mx',x*100+'%');el.style.setProperty('--my',y*100+'%')},{passive:true});
 document.addEventListener('pointerout',e=>{const el=e.target.closest&&e.target.closest(sel);if(el&&!el.contains(e.relatedTarget)){el.style.setProperty('--ry','0deg');el.style.setProperty('--rx','0deg')}})};
tilt('.c',8);tilt('.card',7);

/* ---- apparitions au défilement ---- */
const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));

/* ---- navigation et progression ---- */
const nav=$('#nav'),prog=$('#prog');let ly=scrollY,tick=false;
const onScroll=()=>{const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;
 prog.style.transform=`scaleX(${max>0?y/max:0})`;
 nav.classList.toggle('hide',y>ly&&y>200);ly=y;tick=false};
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});
onScroll();
}

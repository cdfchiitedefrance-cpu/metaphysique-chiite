/* Métaphysique Chiite — animations et filtres de la page d'accueil */
{
const $=s=>document.querySelector(s),root=document.documentElement;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE=matchMedia('(pointer:fine)').matches;
const hex=k=>getComputedStyle(root).getPropertyValue(k).trim();
let C=[];try{C=JSON.parse(document.getElementById('cats').textContent)||[]}catch(e){}
let cur='all';

/* ---- titre lettre à lettre ---- */
const ttl=$('#ttl');let n=0;
const split=node=>{[...node.childNodes].forEach(ch=>{
 if(ch.nodeType===3){const frag=document.createDocumentFragment();
  ch.textContent.split(/(\s+)/).forEach(part=>{if(!part)return;if(/^\s+$/.test(part)){frag.append(' ');return}
   const w=document.createElement('span');w.className='w';
   [...part].forEach(c=>{const l=document.createElement('span');l.className='l';l.style.setProperty('--n',n++);l.textContent=c;w.append(l)});frag.append(w)});
  ch.replaceWith(frag)}else{ch.classList.add('l');ch.style.setProperty('--n',n+=3)}})};
if(ttl&&!RM){ttl.setAttribute('aria-label',ttl.textContent);split(ttl);ttl.querySelectorAll('.w,em').forEach(w=>w.setAttribute('aria-hidden','true'))}

/* ---- rayons du prisme ---- */
const rs=$('#rayset'),W=1040,ox=490,oy=250,N=C.length,ys=C.map((c,i)=>N<2?oy:Math.round(46+i*(390/(N-1))));
const esc=t=>String(t).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
if(rs){
 rs.innerHTML=C.map((c,i)=>{const y=ys[i],col=hex(c.k),lx=1000-12;
  return `<g class="ray" data-id="${esc(c.id)}" tabindex="0" role="button" aria-label="${esc(c.fr)}" style="--i:${i}">
  <linearGradient id="g${i}" gradientUnits="userSpaceOnUse" x1="${ox}" y1="${oy}" x2="${W}" y2="${y}"><stop offset="0" stop-color="${col}" stop-opacity="1"/><stop offset="1" stop-color="${col}" stop-opacity=".12"/></linearGradient>
  <polygon class="fan" points="${ox},${oy-3} ${W},${y-16} ${W},${y+16} ${ox},${oy+3}" fill="url(#g${i})" opacity=".4" filter="url(#soft)"/>
  <line class="ln" pathLength="1" x1="${ox}" y1="${oy}" x2="${W}" y2="${y}" stroke="url(#g${i})" stroke-width="5" stroke-linecap="round"/>
  <line class="pl" pathLength="1" x1="${ox}" y1="${oy}" x2="${W}" y2="${y}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>
  <text class="rl" x="${lx}" y="${y-12}" text-anchor="end">${esc(c.fr)}</text>
  <text class="rl2" x="${lx}" y="${y+27}" text-anchor="end">${esc(c.ar)}</text></g>`}).join('');
 rs.addEventListener('click',e=>{const g=e.target.closest('.ray');if(g)pick(g.dataset.id,true)});
 rs.addEventListener('keydown',e=>{const g=e.target.closest('.ray');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pick(g.dataset.id,true)}});
}
const hero=$('#top');
if(hero&&FINE&&!RM)hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();hero.style.setProperty('--px',((e.clientX-r.left)/r.width-.5)*2);hero.style.setProperty('--py',((e.clientY-r.top)/r.height-.5)*2)});

/* ---- bandeau défilant ---- */
const terms=['Mullā Ṣadrā',...C.map(c=>c.ar).filter(Boolean),'Al-ḥikma al-mutaʿāliya','Sharḥ Uṣūl al-Kāfī','Basīṭ al-ḥaqīqa','Nūr'];
const row=terms.map(t=>`<span>${esc(t)}</span><b></b>`).join('');const mq=$('#mq');if(mq)mq.innerHTML=row+row;

/* ---- schéma de convergence ---- */
const conv=$('#conv');
if(conv){const cio=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');cio.unobserve(en.target)}}),{threshold:.3});cio.observe(conv)}

/* ---- filtres des analyses ---- */
const chips=$('#chips'),grid=$('#grid'),q=$('#q'),spec=$('#spec'),empty=$('#empty');
const cards=[...document.querySelectorAll('#grid .card')];
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
cards.forEach(c=>c.dataset.s=norm(c.textContent));
function render(){const t=norm((q&&q.value||'').trim());let k=0;
 cards.forEach(c=>{const ok=(cur==='all'||c.dataset.c===cur)&&(!t||c.dataset.s.includes(t));c.hidden=!ok;if(ok)c.style.setProperty('--n',k++)});
 if(empty){empty.hidden=k>0;empty.textContent=cards.length?'Aucune analyse ne correspond pour le moment.':'Aucune analyse publiée pour le moment.'}}
function pick(id,scroll){cur=id;
 if(chips)chips.querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===id));
 if(spec)spec.querySelectorAll('.c').forEach(d=>d.classList.toggle('on',d.id==='c-'+id));
 render();if(scroll)$('#analyses').scrollIntoView({behavior:RM?'auto':'smooth'})}
if(chips)chips.addEventListener('click',e=>{const b=e.target.closest('.chip');if(b)pick(b.dataset.id,false)});
if(spec)spec.addEventListener('click',e=>{const b=e.target.closest('button');if(b)pick(b.dataset.id,true)});
if(q)q.addEventListener('input',render);

/* ---- lettre d'information (Netlify Forms) ---- */
const nl=$('#nl'),msg=$('#msg');
if(nl)nl.addEventListener('submit',async e=>{e.preventDefault();const btn=nl.querySelector('button');btn.disabled=true;
 try{const r=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(nl)).toString()});
  if(!r.ok)throw new Error(r.status);nl.reset();msg.textContent='Merci, votre adresse est bien enregistrée.'}
 catch(err){msg.textContent="L'inscription n'a pas pu être enregistrée. Réessayez dans un instant."}
 finally{btn.disabled=false}});
}

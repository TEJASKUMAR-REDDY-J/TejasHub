{
const $=s=>document.querySelector(s), still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const MINTS=['#1c5a4e','#24786a','#2f9c86','#4fc3a1','#8ff0c8','#d6ffee'], CORAL='#ff7256';
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// size a canvas to its box; returns css width/height with the transform set for device pixels
const fit=c=>{const d=Math.min(devicePixelRatio||1,2),w=c.clientWidth,h=c.clientHeight;c.width=w*d;c.height=h*d;const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);return{g,w,h}};

/* ---------- hero: documents -> cleaner -> tokenizer -> shard ---------- */
if($('#line')){
const cv=$('#line'),r=rng(7),N=16;
let g,w,h,u,docs=[],bits=[],fill=[],full=0,n=0,seen=false,L=0,B=0,lanes=[];
const X=()=>({clean:L+B*.27,tok:L+B*.52,sx:Math.round(L+B*.76),sy:Math.round((h-N*u)/2)});
const size=()=>{({g,w,h}=fit(cv));const e=$('.gates');L=e.offsetLeft;B=e.clientWidth;u=Math.max(4,Math.floor(Math.min(h/18,B*.24/N)));const k=Math.max(3,Math.floor(h/(u*5.5)));lanes=Array.from({length:k},(_,i)=>({y:Math.round((i+.5)*h/k-u*2),v:(.5+r()*.45)*Math.max(.45,w/1100),gap:0}));docs=[]};
// one in nine is bad here so the cleaner has something to do; the real rate was 3%
const spawn=l=>docs.push({x:-u*4,y:l.y,v:l.v,bad:++n%9===0,c:Array.from({length:12},()=>MINTS[r()*6|0]),fall:0});
function step(){
 const p=X();
 for(const l of lanes)if((l.gap-=l.v)<0){spawn(l);l.gap=u*(5+r()*9)}
 for(const d of docs){
  if(d.fall){d.fall+=.35;d.y+=d.fall;d.x+=.4}
  else{d.x+=d.v; if(d.bad&&d.x>p.clean-u)d.fall=.1;
   else if(d.x>p.tok-u*1.5){d.gone=1;if(!full)for(let i=0;i<4;i++)if(fill.length+bits.length<N*N){const n=fill.length+bits.length;bits.push({x:p.tok,y:d.y+i*u,n,c:d.c[i*3],t:-i*4,y0:d.y+i*u})}}}
 }
 docs=docs.filter(d=>!d.gone&&d.y<h+u*5);
 for(const b of bits)b.t+=1;
 bits=bits.filter(b=>{if(b.t<58)return true;fill.push(b.c);return false});
 if(!full&&fill.length>=N*N)full=1;
 if(full&&++full>170){full=0;fill=[]}
}
function draw(){
 const p=X();g.clearRect(0,0,w,h);
 g.fillStyle='#0f2420';for(let y=u/2;y<h;y+=u*2){g.fillRect(p.clean,y,u/3,u);g.fillRect(p.tok,y,u/3,u)}
 for(const d of docs)d.c.forEach((c,i)=>{g.fillStyle=d.bad?(i%3?'#a8412e':CORAL):c;g.fillRect(Math.round(d.x+(i%3)*u),Math.round(d.y+(i/3|0)*u),u-2,u-2)});
 g.fillStyle='#0d1f1b';for(let i=0;i<N*N;i++)g.fillRect(p.sx+(i%N)*u,p.sy+(i/N|0)*u,u-2,u-2);
 const wave=full/3;
 fill.forEach((c,i)=>{const row=i/N|0;g.fillStyle=full&&Math.abs(row-wave)<1.5?'#fff':c;g.fillRect(p.sx+(i%N)*u,p.sy+row*u,u-2,u-2)});
 for(const b of bits){if(b.t<0)continue;const k=b.t/58,e=k*k*(3-2*k),tx=p.sx+(b.n%N)*u,ty=p.sy+(b.n/N|0)*u;g.fillStyle=b.c;g.fillRect(Math.round(b.x+(tx-b.x)*e),Math.round(b.y0+(ty-b.y0)*e),u-2,u-2)}
 if(full>55){g.strokeStyle='#8ff0c8';g.lineWidth=3;g.strokeRect(p.sx-7,p.sy-7,N*u+12,N*u+12)}
}
size();for(let i=0;i<1500;i++)step();draw();
new ResizeObserver(()=>{if(cv.clientWidth!==w||cv.clientHeight!==h){size();for(let i=0;i<900;i++)step();draw()}}).observe(cv);
if(!still){new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(cv);
 let last=0;const loop=t=>{if(seen&&t-last>15){last=t;step();draw()}requestAnimationFrame(loop)};requestAnimationFrame(loop)}
}


/* ---------- token plan: one cell per 10 billion planned unique tokens ---------- */
if($('#plan')){
const P=[['Code',3992.2,'#8ff0c8'],['English',2560,'#2f9c86'],['Maths',525.7,'#ff7256'],['Science',470,'#ffd0a6'],['Indian languages',184.7,'#e8f3ee'],['Commits, notebooks, Q&A',11,'#7c8f88']];
const T=v=>v>=1000?(v/1000).toFixed(2)+'T':Math.round(v)+'B';
$('#key').innerHTML=P.map(([n,v,c])=>`<span><i style="background:${c}"></i>${n} <b>${T(v)}</b></span>`).join('');
const cells=P.flatMap(([,v,c])=>Array(Math.round(v/10)).fill(c)),cv=$('#plan');
// fills column by column so each type reads as one block
const draw=()=>{const {g,w,h}=fit(cv);let s=Math.sqrt(w*h/cells.length);while(Math.floor(w/s)*Math.floor(h/s)<cells.length)s*=.995;const rows=Math.floor(h/s),gap=s>9?2:1;cells.forEach((c,i)=>{g.fillStyle=c;g.fillRect((i/rows|0)*s,i%rows*s,s-gap,s-gap)})};
new ResizeObserver(draw).observe(cv);
}

/* ---------- Amazon ML Challenge: one cell per team, 157th lit ---------- */
if($('#teams')){
const cv=$('#teams'),n=30000,at=156;
const draw=()=>{const {g,w,h}=fit(cv);let s=Math.sqrt(w*h/n);while(Math.floor(w/s)*Math.floor(h/s)<n)s*=.995;const cols=Math.floor(w/s),r=rng(3),gap=s>5?1.5:.8;
 for(let i=0;i<n;i++){g.fillStyle=['#16312b','#1b3d35','#214a41'][r()*3|0];g.fillRect(i%cols*s,(i/cols|0)*s,s-gap,s-gap)}
 const m=13,cx=at%cols*s+s/2,cy=Math.max(m+2,(at/cols|0)*s+s/2);g.font='400 28px "Jersey 25",monospace';
 const right=cx<w-190,tw=g.measureText('This one is us').width;
 g.fillStyle='#07110f';g.fillRect(cx-m-4,cy-m-4,2*m+8,2*m+8);g.fillRect(right?cx+m+4:cx-m-tw-20,cy-m-4,tw+16,2*m+8);
 g.fillStyle='#8ff0c8';g.fillRect(cx-m,cy-m,2*m,2*m);g.fillStyle='#e8f3ee';g.textBaseline='middle';g.fillText('This one is us',right?cx+m+12:cx-m-tw-12,cy+1)};
new ResizeObserver(draw).observe(cv);document.fonts?.ready.then(draw);
}
}

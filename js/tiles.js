/* محرك الشرائح: يعرض الصفحة كمربعات 256px. البيانات المتجهة لا تتغير. */
window.createTiles=d=>{
'use strict';
const N=256,root=document.createElement('div');root.id='tl';
root.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none';d.after.after(root);
let pg=null,key='',level=0,layers=new Map,seen=new Map,order=[],job=0,raf=0;
const sig=o=>o.p?[o.p.length,o.p[0],o.c,o.w,o.op,o.nib].join():JSON.stringify(o,(k,v)=>k=='src'||k=='ink'?undefined:v)+(o.ink?o.ink.length:'')+(o.t=='i'?d.getImg(o.src).complete:'');
const box=o=>{const b=d.bb(o),m=(o.w&&(o.p||o.a)?o.w:0)+26;return[b[0]-m,b[1]-m,b[2]+m,b[3]+m]};
const hit=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const area=t=>{const s=N/t.q;return[t.i*s,t.j*s,(t.i+1)*s,(t.j+1)*s]};
function paint(t){
  const c=t.x,r=area(t);c.setTransform(t.q,0,0,t.q,-t.i*N,-t.j*N);c.imageSmoothingQuality='high';
  d.paper(c,pg);const tapes=[];
  for(const o of pg.o){if(!hit(seen.get(o)?.b||box(o),r))continue;o.t=='tape'?tapes.push(o):d.obj(c,o)}
  for(const o of tapes)d.obj(c,o)
}
function range(q,margin){
  const v=d.view(),s=N/q,W=d.W(),H=d.H(),m=margin/v.k;
  const x0=Math.max(0,-v.tx/v.k-m),y0=Math.max(0,-v.ty/v.k-m),x1=Math.min(W,(v.vw-v.tx)/v.k+m),y1=Math.min(H,(v.vh-v.ty)/v.k+m);
  return x1>x0&&y1>y0?[Math.floor(x0/s),Math.floor(y0/s),Math.ceil(x1/s)-1,Math.ceil(y1/s)-1]:null
}
function layer(q){
  let l=layers.get(q);
  if(!l){const el=document.createElement('div');el.style.cssText='position:absolute;inset:0';root.append(el);layers.set(q,l={el,t:new Map})}
  return l
}
function make(l,q,i,j){
  const c=document.createElement('canvas');c.width=c.height=N+1;
  const s=(N+1)/q;c.style.cssText=`position:absolute;right:auto;bottom:auto;left:${i*N/q}px;top:${j*N/q}px;width:${s}px;height:${s}px`;
  const t={c,x:c.getContext('2d',{alpha:false}),q,i,j};paint(t);l.el.append(c);l.t.set(i+'_'+j,t)
}
const free=t=>{t.c.width=t.c.height=0;t.c.remove()};
const drop=q=>{const l=layers.get(q);if(l){l.t.forEach(free);l.el.remove();layers.delete(q)}};
/* يولّد المفقود ضمن ميزانية زمنية؛ يعيد true عند اكتمال الظاهر */
function fill(ms){
  if(!pg||!level)return true;const q=level,r=range(q,128);if(!r)return true;
  const l=layer(q),end=performance.now()+ms;
  for(let j=r[1];j<=r[3];j++)for(let i=r[0];i<=r[2];i++){
    if(l.t.has(i+'_'+j))continue;make(l,q,i,j);
    if(performance.now()>end)return false
  }
  l.t.forEach((t,k)=>{if(t.i<r[0]-1||t.i>r[2]+1||t.j<r[1]-1||t.j>r[3]+1){free(t);l.t.delete(k)}});
  for(const o of [...layers.keys()])if(o!==q)drop(o);
  return true
}
/* requestIdleCallback غير متوفر في Safari/iOS، لذا البديل setTimeout */
const idle=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:80}):f=>setTimeout(f,16);
function pump(){if(!job)job=idle(()=>{job=0;if(!fill(7))pump()})}
const want=()=>{const v=d.view(),z=Math.max(.5,Math.min(8,v.k*d.DPR));return Math.pow(2,Math.ceil(Math.log2(z)*2-.05)/2)};
function view(){
  if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(!pg)return;
    if(!level||!d.moving())level=want();if(!fill(6))pump()})
}
function reset(){for(const q of [...layers.keys()])drop(q);seen=new Map;order=[];pg=null;key=''}
function sync(p){
  const k=[p.bg,p.pc,p.mbg,p.ex,p.ir,d.W(),d.H(),d.fontGen(),p.img?p.img.length+':'+d.getImg(p.img).complete:''].join('|');
  const full=p!==pg||k!==key;if(full){reset();pg=p;key=k}
  const next=new Map,dirty=[],added=[];
  for(const o of p.o){
    const s=sig(o),old=seen.get(o),b=old&&old.s===s?old.b:box(o);next.set(o,{s,b});
    if(!old)added.push(o);else if(old.s!==s)dirty.push(old.b,b)
  }
  for(const[o,v]of seen)if(!next.has(o))dirty.push(v.b);
  const kept=order.filter(o=>next.has(o)),reordered=kept.some((o,i)=>p.o[i]!==o);
  seen=next;order=p.o.slice();
  if(!level)level=want();
  if(!full){
    /* الإضافة في النهاية: ندمج الضربة فوق الشرائح دون إعادة رسمها */
    const append=!dirty.length&&!reordered&&!p.o.some(o=>o.t=='tape');
    if(!append)added.forEach(o=>dirty.push(next.get(o).b));
    for(const q of [...layers.keys()])if(q!==level&&(dirty.length||added.length))drop(q);
    layers.forEach(l=>l.t.forEach(t=>{
      const r=area(t);
      if(reordered||dirty.some(b=>hit(b,r)))paint(t);
      else if(append)for(const o of added)if(hit(next.get(o).b,r))d.obj(t.x,o)
    }))
  }
  fill(1e4)
}
return{sync,view,reset}
};

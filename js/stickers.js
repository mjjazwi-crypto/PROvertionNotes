/* ملصق من صور الجهاز مع إزالة الخلفية (يعمل دون إنترنت) */
window.createPhotoSticker=insert=>()=>{
  const f=document.createElement('input');f.type='file';f.accept='image/*';
  f.onchange=()=>{const file=f.files[0];if(!file)return;const u=URL.createObjectURL(file),im=new Image();
    im.onload=()=>{URL.revokeObjectURL(u);edit(im)};im.onerror=()=>URL.revokeObjectURL(u);im.src=u};
  f.click();
  function edit(im){
    const s=Math.min(1,900/Math.max(im.width,im.height)),W=Math.max(1,Math.round(im.width*s)),H=Math.max(1,Math.round(im.height*s));
    const box=document.createElement('div');
    box.style.cssText='position:fixed;inset:0;z-index:75;background:#111c;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;padding:calc(16px + env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom));color:#fff';
    const b='style="padding:12px 16px;border-radius:12px;border:0;font:700 15px Cairo,sans-serif"';
    box.innerHTML=`<div>المس أي جزء متبقٍ من الخلفية لحذفه</div><canvas width="${W}" height="${H}" style="max-width:100%;max-height:60vh;touch-action:none;background:repeating-conic-gradient(#777 0 25%,#999 0 50%) 0 0/20px 20px"></canvas><label>قوة الإزالة <input type="range" min="5" max="120" value="38"></label><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button ${b} data-a="ok">إضافة الملصق</button><button ${b} data-a="raw">بدون إزالة</button><button ${b} data-a="x">إلغاء</button></div>`;
    document.body.append(box);
    const c=box.querySelector('canvas'),x=c.getContext('2d',{willReadFrequently:true}),range=box.querySelector('input');
    x.drawImage(im,0,0,W,H);const src=x.getImageData(0,0,W,H),taps=[];
    /* تعبئة متصلة من الحواف ومن نقاط اللمس */
    function cut(){
      const out=new ImageData(new Uint8ClampedArray(src.data),W,H),p=out.data,a=src.data,tol=(+range.value)**2*3,seen=new Uint8Array(W*H),q=new Int32Array(W*H);
      const run=seeds=>{
        for(const seed of seeds){
          if(seen[seed])continue;const r=a[seed*4],g=a[seed*4+1],bl=a[seed*4+2];let h=0,n=0;
          const push=i=>{if(seen[i])return;const j=i*4,dr=a[j]-r,dg=a[j+1]-g,db=a[j+2]-bl;if(dr*dr+dg*dg+db*db<=tol){seen[i]=1;q[n++]=i}};
          push(seed);
          while(h<n){const i=q[h++],X=i%W;p[i*4+3]=0;if(X)push(i-1);if(X<W-1)push(i+1);if(i>=W)push(i-W);if(i<W*(H-1))push(i+W)}
        }
      };
      const edge=[];for(let i=0;i<W;i+=8)edge.push(i,W*(H-1)+i);for(let j=0;j<H;j+=8)edge.push(j*W,j*W+W-1);
      run(edge);run(taps);
      /* تنعيم الحافة */
      for(let i=W;i<W*(H-1);i++)if(p[i*4+3]&&(!p[i*4-1]||!p[i*4+7]||!p[(i-W)*4+3]||!p[(i+W)*4+3]))p[i*4+3]=150;
      x.putImageData(out,0,0)
    }
    function done(){
      const p=x.getImageData(0,0,W,H).data;let x0=W,y0=H,x1=-1,y1=-1;
      for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(p[(j*W+i)*4+3]>20){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}
      if(x1<0)return;const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;
      o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);
      box.remove();insert(o.toDataURL('image/png'),o.width,o.height)
    }
    range.onchange=cut;
    c.onpointerdown=e=>{const r=c.getBoundingClientRect();taps.push(Math.min(H-1,Math.max(0,(e.clientY-r.top)*H/r.height|0))*W+Math.min(W-1,Math.max(0,(e.clientX-r.left)*W/r.width|0)));cut()};
    box.onclick=e=>{const a=e.target.dataset.a;if(a=='x')box.remove();else if(a=='ok')done();else if(a=='raw'){x.putImageData(src,0,0);done()}};
    cut()
  }
};

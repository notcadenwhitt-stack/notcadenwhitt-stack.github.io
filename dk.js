(()=>{const v=(location.search.match(/[?&]dk=(\w+)/)||[])[1]||'',L=window.__dk=[],T=()=>Math.round(performance.now());let n=0;
const g0=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){const g=g0.call(this,t,o);if(g&&/webgl/.test(t)&&!g.__i){g.__i=++n;const c=this;L.push([T(),'ctx',g.__i,t,c.className||c.parentElement?.className||'']);c.addEventListener('webglcontextlost',()=>L.push([T(),'LOST',g.__i,c.className]));
const x0=g.getExtension.bind(g);g.getExtension=k=>{const x=x0(k);if(k==='WEBGL_lose_context'){L.push([T(),'lose asked',g.__i]);if(v.includes('n'))return null}return x};
const i0=g.texImage2D.bind(g);g.texImage2D=(...a)=>{const s=a[a.length-1];let m=null;try{if(s&&s.getContext){const z=g0.call(s,'2d').getImageData(0,s.height>>1,s.width,1).data;m=0;for(let i=0;i<z.length;i+=4)m=Math.max(m,z[i])}}catch(e){m=''+e}i0(...a);L.push([T(),'tex',g.__i,s&&s.width,m,g.getError()])}}return g};
let C;Object.defineProperty(window,'Crowd',{configurable:true,get:()=>C,set(f){C=(cv,...r)=>{const o=f(cv,...r),d0=o.draw;let k=0;const g=()=>g0.call(cv,'webgl');
const look=w=>{const q=g();if(!q)return;const p=new Uint8Array(4*q.drawingBufferWidth);q.readPixels(0,q.drawingBufferHeight*.7|0,q.drawingBufferWidth,1,6408,5121,p);let m=0;for(let i=1;i<p.length;i+=4)m=Math.max(m,p[i]);L.push([T(),w,q.__i,'green',m,'lost',q.isContextLost(),'err',q.getError(),cv.className])};
o.draw=x=>{d0(x);if(k++<3||k%12===0)look('draw'+k)};if(v.includes('e'))o.ready.then(()=>o.draw({}),()=>{});return o}}});
})();

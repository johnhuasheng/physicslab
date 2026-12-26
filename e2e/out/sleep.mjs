import { rolldown } from 'rolldown'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const out=resolve('e2e/out/sleep-b.mjs')
const b=await rolldown({input:'v',plugins:[{name:'v',resolveId:i=>i==='v'?i:null,load:i=>i==='v'?`export { SimWorld } from ${JSON.stringify(resolve('src/core/sim/world.ts'))}; export { emptyScene } from ${JSON.stringify(resolve('src/core/model.ts'))}`:null}],logLevel:'silent'});await b.write({file:out,format:'esm'})
const {SimWorld,emptyScene}=await import(pathToFileURL(out))
const base={a:0,vx:0,vy:0,w:0,material:'wood',density:650,friction:0.4,restitution:0.2,drag:1,collide:true,layer:'L1',name:'k'},wall=(id,x)=>({...base,id,x,y:30,fixed:true,shape:{kind:'box',w:1,h:60}})
const mk=(n,boxes)=>({...emptyScene(),bodies:[wall('l',-11),wall('r',11),...Array.from({length:n},(_,i)=>({...base,id:'b'+i,fixed:false,shape:!boxes&&i%2?{kind:'circle',r:0.22}:{kind:'box',w:0.4,h:0.4},x:-10+(i%40)*0.5,y:0.5+Math.floor(i/40)*0.5}))]})
for(const [n,bx] of [[500,true],[500,false],[1000,false],[2000,false]]){const w=new SimWorld(mk(n,bx)),L=[];for(let s=5;s<=60;s+=5){const t=performance.now();for(let i=0;i<600;i++)w.step();let a=0;for(const r of w.bodies.values())if(r.body.isDynamic()&&r.body.isAwake())a++;L.push(`${s}s:${a}/${((performance.now()-t)/600).toFixed(2)}ms`)}console.log(n,bx?'全方块':'方块加圆',L.join(' '))}

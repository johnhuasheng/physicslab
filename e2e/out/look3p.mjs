import { start } from '../lib.mjs'
for (const [w,h,touch,tag] of [[390,760,true,'p'],[1280,800,false,'d']]) {
 const L = await start({ w, h, touch }), P = L.page
 await L.st(()=>__lab.useLab.setState({theme:'board'}))
 if (w<700) await P.selectOption('.modes','three'); else await P.click('[data-mode=three]')
 await P.waitForFunction(()=>globalThis.__three?.l.link?.ready,null,{timeout:30000}); await P.evaluate(()=>{__three.v.auto=false;__three.v.ratio=0.5;__three.v.useAO=false})
 await P.selectOption('[aria-label="3D 场景"]','balance'); await L.wait(1200); await L.shot('l3-'+tag+'0')
 await P.locator('[title="逻辑控制"]').click(); await L.wait(600); await L.shot('l3-'+tag+'1')
 await P.locator('.lg3 .logic svg text').nth(2).click({force:true}); await L.wait(300); await L.shot('l3-'+tag+'2'); console.log(L.errors); await L.done() }

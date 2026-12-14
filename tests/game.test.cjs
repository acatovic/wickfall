// Exercise the shipped game loop without an installed browser. Graphics calls are
// stubbed here. The art checks inspect the actual generated texture bytes.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const vm=require('node:vm')

function boot(){
  const noop=()=>{}
  const gl=new Proxy({getParameter:()=>4096,getShaderParameter:()=>true,getProgramParameter:()=>true},
    {get:(o,k)=>o[k]??noop})
  const context=vm.createContext({
    document:{querySelector:()=>({getContext:()=>gl}),querySelectorAll:()=>[]},
    addEventListener:noop,requestAnimationFrame:noop,window:{}
  })
  const evaluate=src=>vm.runInContext(src,context)
  for(const file of ['pixels.js','world.js','canyon.js','actors.js','game.js']){
    vm.runInContext(readFileSync(join(__dirname,'..',file),'utf8'),context,{filename:file})
  }
  return evaluate(`({
    get state(){return state},get p(){return player},press, release:k=>keys.delete(k),
    step:()=>update(1/120),draw,get monsters(){return monsters},get flies(){return flies},get colors(){return colors},allDone,
    get level(){return level},startCanyon:()=>start(canyon),
    get layers(){return [sky,far,trees,air,ruins,terrain,details,actors,front,frame,hud]}
  })`)
}
const game=boot()
function until(done,n=700){
  for(let i=0;i<n&&!done();i++){
    assert.equal(game.state,'play')
    game.step()
  }
  assert.ok(done(),'Timed out waiting for '+done)
}
function frames(n){
  for(let i=0;i<n&&game.state==='play';i++)game.step()
}
function go(x){
  const d=Math.sign(x-game.p.x),key=d===1?'KeyD':'KeyA'
  if(Math.abs(game.p.x-x)>5){
    game.press(key)
    until(()=>d*(game.p.x-x)>-5||game.state==='cleared'||game.state==='won')
    game.release(key)
    frames(14)
  }
}
function jump(x){
  game.press('Space');frames(7);go(x);game.release('Space')
  until(()=>game.p.floor)
}
function drop(){
  game.press('KeyS');frames(5);game.release('KeyS')
  until(()=>game.p.floor)
}
function climb(x,y){
  go(x)
  const k=y<game.p.y?'KeyW':'KeyS'
  game.press(k)
  until(()=>game.p.floor&&game.p.y===y)
  game.release(k)
}
function fight(i){
  const m=game.monsters[i]
  for(let j=0;j<12&&m.hp;j++){
    const d=Math.sign(m.x-game.p.x)
    if(Math.abs(m.x-game.p.x)>26)go(m.x-22*d)
    frames(42)
  }
  assert.equal(m.hp,0,'Enemy '+i+' at '+m.x+','+m.y+' from '+game.p.x+','+game.p.y)
}
function checkArt(){
  assert.equal(new Set(game.colors.map(String)).size,72)
  for(const layer of game.layers){
    assert.ok(layer.data.every(c=>c<72||c===255))
  }
}
test('both levels from spawn to the final shrine using only gameplay inputs',()=>{
  checkArt()
  game.press('KeyJ')
  go(240);jump(373);fight(0)
  climb(520,116);go(438);drop();go(350);drop();go(348)
  fight(1);go(776);climb(725,225);climb(818,145);go(866)
  jump(1001);fight(2);climb(1151,254);go(1183);go(1219)
  jump(1322);fight(3);climb(1418,135);go(1464);drop()
  go(1571);fight(4);go(1776);climb(1823,245);jump(1905)
  fight(5);go(1980);jump(2113);fight(6)
  assert.equal(game.allDone(),false)
  go(2247);assert.equal(game.allDone(),true)
  go(2163)
  assert.equal(game.state,'cleared')
  game.draw()
  game.release('KeyJ')
  game.press('Space');game.release('Space')
  assert.equal(game.level.name,'Ember Canyon')
  assert.equal(game.p.hp,5)
  assert.equal(game.flies.some(f=>f.taken),false)
  game.draw()
  checkArt()

  game.press('KeyJ')
  go(300);jump(422);fight(0)
  climb(530,112);go(610);drop();go(713)
  fight(1);climb(801,244);go(900);drop();go(1020)
  climb(1080,225);fight(2);climb(1190,143);go(1316);jump(1448)
  fight(3);go(1691);until(()=>game.p.floor);climb(1780,242);fight(4)
  climb(1910,159);go(1978);jump(2110);go(2214);drop();fight(5)
  go(2280);climb(2370,211);fight(6);go(2519);jump(2635)
  climb(2750,98);fight(7);go(2946);until(()=>game.p.floor)
  climb(3300,242);climb(3180,160);fight(8);go(3074)
  go(3340);drop();fight(9);climb(3510,185);go(3568);go(3650)
  climb(3720,218);climb(3830,136);fight(10);go(3960);jump(4090)
  fight(11);go(4397);climb(4480,235);fight(12);climb(4570,152)
  go(4617);drop();drop();go(4840);climb(4780,175);fight(13)
  go(4937);jump(5075);fight(14);go(5188);jump(5307);fight(15)
  assert.equal(game.allDone(),false)
  go(5475)
  assert.deepEqual(Array.from(game.flies.filter(f=>!f.taken),f=>f.x),[])
  go(5410)
  assert.equal(game.state,'won')
  game.draw()
  game.press('Space')
  assert.equal(game.level.name,'The Hollow Belfry')
  assert.equal(game.state,'play')
  assert.equal(game.flies.some(f=>f.taken),false)
  game.draw()
  checkArt()
})
test('restart, pause, fatal damage and retry with saved progress',()=>{
  const g=boot()
  g.press('Escape');assert.equal(g.state,'pause');g.draw()
  g.press('KeyR');assert.equal(g.state,'play')
  g.press('KeyD')
  for(let i=0;i<2400&&g.state==='play';i++){
    if(i===83)g.press('Space')
    if(i===215)g.release('Space')
    if(i===315)g.release('KeyD')
    g.step()
  }
  assert.equal(g.state,'lost')
  g.draw()
  assert.ok(g.flies[0].taken)
  g.press('Space')
  assert.equal(g.state,'play')
  assert.equal(g.p.hp,5)
  assert.ok(g.flies[0].taken)
})
test('the lower path can be traversed in both directions with the shrine locked',()=>{
  const g=boot()
  g.press('KeyS');g.step();g.release('KeyS')
  g.press('KeyD');g.press('KeyJ')
  for(let i=0;i<1920;i++)g.step()
  assert.ok(g.p.x>2200)
  assert.equal(g.allDone(),false)
  g.draw()
  g.release('KeyD');g.press('KeyA')
  for(let i=0;i<2200;i++)g.step()
  assert.equal(g.state,'play')
  assert.equal(g.p.x,10)
  assert.equal(g.p.y,319)
  g.draw()
})
test('canyon rocks warn, spring, land, and reset on a checkpoint retry',()=>{
  const g=boot()
  g.startCanyon()
  const rock=g.monsters[0]
  function walkTo(x){
    g.press('KeyD')
    for(let i=0;i<500&&g.p.x<x;i++)g.step()
    g.release('KeyD')
    assert.ok(g.p.x>=x)
  }
  walkTo(293)
  g.press('Space')
  walkTo(478)
  g.release('Space')
  assert.ok(rock.wind>0)
  assert.equal(rock.y,rock.ground)
  g.draw()
  for(let i=0;i<60;i++)g.step()
  assert.ok(rock.dash>0&&rock.y<rock.ground-30)
  assert.equal(g.p.hp,5)
  g.draw()
  for(let i=0;i<60;i++)g.step()
  assert.equal(rock.y,rock.ground)
  assert.equal(g.p.hp,4)
  assert.ok(rock.cool>0)
  for(let i=0;i<2000&&g.state==='play';i++){
    if(g.p.x<rock.x-4)g.press('KeyD')
    else g.release('KeyD')
    g.step()
  }
  assert.equal(g.state,'lost')
  g.press('Space')
  assert.equal(g.level.name,'Ember Canyon')
  assert.equal(g.p.x,440)
  assert.equal(g.p.hp,5)
  assert.ok(g.flies[0].taken)
  assert.equal(rock.x,rock.home)
  assert.equal(rock.y,rock.ground)
  assert.equal(rock.dash,0)
  g.press('Escape');g.press('KeyR')
  assert.equal(g.level.name,'Ember Canyon')
  assert.equal(g.p.x,126)
  assert.equal(g.flies[0].taken,false)
})

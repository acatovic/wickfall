'use strict'
const keys=new Set()
let cam=0,camera=0,time=0,shake=0,freeze=0,player,monsters,flies,particles,checkpoint
let state='play',jumpBuffer=0,slashBuffer=0,drop=false,tracked=false,muted=false,audio
function start(next=belfry){
  loadWorld(next)
  checkpoint=level.spawn
  time=0;cam=camera=0;shake=freeze=jumpBuffer=0;tracked=drop=false
  flies=level.nests.map(([x,y],i)=>({x,y,i,taken:false}))
  monsters=level.homes.map(([x,y,a,b,type])=>{
    let boss=type==='boss',hp=boss?6:2
    return {home:x,ground:y,a,b,boss,winged:type==='winged',rock:type==='rock',hp,maxHp:hp}
  })
  for(let b of birds)b.length=2
  particles=[]
  spawn()
}
function spawn(){
  const [x,y]=checkpoint
  player={x,y,vx:0,vy:0,dir:1,hp:5,inv:0,hurt:0,attack:0,combo:0,land:0,
    stride:0,ladder:null,coyote:.1,floor:platforms.find(q=>q.y===y&&q.a<=x&&x<=q.b)}
  for(let m of monsters){
    m.x=m.home;m.y=m.ground;m.dir=-1;m.hit=-1
    m.stride=m.wind=m.dash=m.stun=m.flash=0
    m.cool=m.rock?0:.5
  }
  state='play';keys.clear();jumpBuffer=slashBuffer=0;drop=false
}
function sound(f,to,duration,volume=.04,type='sine',delay=0){
  if(!audio||muted)return
  let a=audio.currentTime+delay,osc=audio.createOscillator(),gain=audio.createGain()
  osc.type=type;osc.frequency.setValueAtTime(f,a);osc.frequency.exponentialRampToValueAtTime(to,a+duration)
  gain.gain.setValueAtTime(.0001,a);gain.gain.exponentialRampToValueAtTime(volume,a+.008)
  gain.gain.exponentialRampToValueAtTime(.0001,a+duration)
  osc.connect(gain).connect(audio.destination);osc.start(a);osc.stop(a+duration)
}
function chimes(notes){
  notes.forEach((v,i)=>{sound(v,v,.75,.055,'sine',.102*i);sound(v*2,v*2,.34,.014,'sine',.102*i)})
}
function press(k){
  if(keys.has(k))return
  if(!audio&&window.AudioContext)audio=new AudioContext()
  if(audio?.state==='suspended')audio.resume()
  if(k==='KeyM'){muted=!muted;sound(520,780,.14);return}
  if(state==='cleared'){
    if(['Space','Enter','KeyJ'].includes(k))start(canyon)
    return
  }
  if(state==='lost'||state==='won'){
    if(['Space','Enter','KeyJ','KeyR'].includes(k)){
      if(state==='lost'&&k!=='KeyR'){spawn();player.inv=2;camera=clamp(player.x-290,0,level.width-W)}
      else start(state==='won'?belfry:level)
    }
    return
  }
  if(k==='Escape'||k==='KeyP'||k==='KeyH'){
    state=state==='pause'?'play':'pause';keys.clear();jumpBuffer=0;drop=false;return
  }
  if(state==='pause'){
    if(k==='KeyR')start(level)
    if(k==='Space'||k==='Enter')state='play'
    return
  }
  keys.add(k)
  if(['Space','KeyZ','KeyK'].includes(k))jumpBuffer=.14
  if(['KeyJ','KeyX','KeyF','ControlLeft'].includes(k))slashBuffer=.12
  if(k==='KeyS'||k==='ArrowDown')drop=true
}
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return
  if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()
  if(!e.repeat)press(e.code)
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>{keys.clear();jumpBuffer=0;drop=false;if(time>1&&state==='play')state='pause'})
for(let el of document.querySelectorAll('button')){
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);el.classList.add('on');press(el.dataset.key)}
  el.onlostpointercapture=()=>{keys.delete(el.dataset.key);el.classList.remove('on')}
}
canvas.onpointerdown=e=>{
  let b=canvas.getBoundingClientRect(),x=(e.clientX-b.x)*W/b.width,y=(e.clientY-b.y)*H/b.height
  if(y<38&&x>580)press(x>602?'Escape':'KeyM')
  else if(state!=='play')press('Space')
  else if(e.pointerType==='mouse')press('KeyJ')
}
addEventListener('pointerup',e=>{if(e.pointerType==='mouse')keys.delete('KeyJ')})
function burst(x,y,n,cols,speed,g=160){
  for(let i=0;i<n;i++){
    let a=rand()*TAU,v=rand()*speed,life=.22+rand()*.42
    particles.push({x,y,vx:cos(a)*v,vy:sin(a)*v-speed*.45,c:choose(cols),life,g})
  }
}
const down=(...codes)=>codes.some(c=>keys.has(c))
const arrowX=()=>Number(down('ArrowRight','KeyD'))-Number(down('ArrowLeft','KeyA'))
const arrowY=()=>Number(down('ArrowDown','KeyS'))-Number(down('ArrowUp','KeyW'))
function move(dt){
  let p=player,dx=arrowX(),dy=arrowY()
  for(let k of ['inv','hurt','attack','land','coyote'])p[k]=max(0,p[k]-dt*(k==='land'?6:1))
  if(p.floor)p.coyote=.1
  if(dy&&!p.ladder&&!p.hurt){
    let l=ladders.find(([x,y,v])=>abs(x-p.x)<11&&(dy<0?p.y>y+1&&p.y<=v+2:p.y>=y-2&&p.y<v-1))
    if(l){p.ladder=l;p.x=l[0];p.vx=p.vy=0;p.floor=null;p.attack=0}
  }
  if(p.ladder&&dx&&!dy)p.ladder=null
  if(drop&&p.floor&&p.floor.y<319){
    p.y+=3;p.vy=56;p.floor=null;p.coyote=0
  }
  drop=false
  if(jumpBuffer>0&&(p.coyote||p.ladder)&&!p.hurt){
    p.vy=-359;p.floor=null;p.ladder=null;p.coyote=0;jumpBuffer=0
    burst(p.x,p.y,7,[9,11,14],36);sound(174,415,.17,.04,'triangle')
  }
  jumpBuffer-=dt;slashBuffer-=dt
  if(p.ladder){
    p.y+=dy*dt*95;p.stride+=dt*dy*14
    let edge=dy<0?p.ladder[1]:p.ladder[2]
    if((p.y-edge)*dy>=0&&dy){
      p.y=edge;p.ladder=null;p.floor=platforms.find(q=>q.y===edge&&q.a<=p.x&&q.b>=p.x)
    }
    return
  }
  if(dx&&!p.hurt&&p.attack<.17)p.dir=dx
  if((slashBuffer>0||down('KeyJ','KeyX','KeyF','ControlLeft'))&&!p.attack&&!p.hurt){
    p.attack=.32;p.combo++;slashBuffer=0
    if(dx)p.vx+=p.dir*42
    sound(680,63,.17,.041,'triangle')
  }
  if(!p.hurt)p.vx+=clamp(dx*132-p.vx,-dt*(p.floor?1320:875),dt*(p.floor?1320:875))
  p.x=clamp(p.x+p.vx*dt,10,level.width-11)
  if(p.floor){
    let last=floor(p.stride/PI)
    p.stride+=abs(p.vx)*dt*.145
    if(last!==floor(p.stride/PI)){
      sound(105,42,.072,.029,'triangle')
      burst(p.x-p.dir*4,p.y,3,[8,10,12],19)
    }
  }
  let old=p.y
  if(p.vy<0&&!down('Space','KeyZ','KeyK'))p.vy+=dt*570
  p.vy=min(p.vy+dt*687,420)
  p.y+=p.vy*dt;p.floor=null
  for(let q of platforms){
    if(p.x<q.a-3||p.x>q.b+3||old>q.y||p.y<q.y)continue
    if(p.vy>100){
      p.land=min(1,p.vy/310)
      burst(p.x,p.y,9,[8,9,12,14],44);sound(140,48,.115,.062,'triangle')
    }
    p.y=q.y;p.vy=0;p.floor=q
  }
  for(let pos of level.checkpoints){
    if(p.floor&&pos[0]>checkpoint[0]&&abs(p.x-pos[0])<22&&p.y===pos[1])checkpoint=pos
  }
}
// A rock breaks the surface, springs toward the player's last position,
// then stays above ground long enough for a counterattack.
function spring(m,dt){
  if(m.dash){
    m.dash=max(0,m.dash-dt)
    const t=1-m.dash/.7
    m.x=mix(m.launch,m.target,t)
    m.y=m.ground-4*48*t*(1-t)
    if(!m.dash){
      m.cool=1.1
      burst(m.x,m.y,13,[6,8,12,14],65,220)
      sound(117,36,.14,.06,'triangle')
    }
  }else if(m.wind){
    m.wind=max(0,m.wind-dt)
    if(!m.wind){
      m.launch=m.x
      m.target=clamp(player.x,max(m.a,m.x-68),min(m.b,m.x+68))
      m.dash=.7
      burst(m.x,m.y,18,[5,9,11,14],85,260)
      sound(84,245,.19,.05,'triangle')
    }
  }else if(!m.cool&&abs(player.x-m.x)<105&&abs(player.y-m.ground)<45){
    m.dir=player.x<m.x?-1:1
    m.wind=.42
    sound(65,100,.35,.022,'sawtooth')
  }
}
function enemy(m,dt){
  if(!m.hp)return
  for(let k of ['cool','flash','stun'])m[k]=max(0,m[k]-dt)
  if(m.rock){
    spring(m,dt)
    if(!m.dash&&!m.wind&&!m.cool)return
  }
  let p=player,x=p.x-m.x,y=p.y-m.y,r=m.boss?25:m.rock?11:14
  if(p.attack>.092&&p.attack<.291&&m.hit!==p.combo&&abs(x)<29+r&&x*p.dir<r&&y>=-24&&y<=28+(m.boss?12:0)){
    m.hit=p.combo;m.hp--;m.flash=.08;m.stun=m.boss?.17:.31
    if(m.rock){
      m.wind=0
      if(!m.dash)m.cool=1.1
    }else{
      if(!m.boss){m.wind=m.dash=0;m.cool=.52}
      m.x+=p.dir*(m.boss?4:11)
    }
    freeze=.052;shake=m.hp?2:4
    burst(m.x,m.y-r,14,[42,44,54,30],98)
    sound(186,46,.17,.08,'sawtooth')
    if(!m.hp){
      burst(m.x,m.y-r,m.boss?77:38,m.rock?[1,3,6,8,12,55]:[0,1,3,48,52,54,55],104)
      sound(90,26,.45,.12,'triangle')
      if(m.boss)chimes([392,523,659])
      return
    }
  }
  if(m.stun&&!m.boss)return
  if(!m.rock)patrol(m,dt,x,y)
  if(!p.inv&&!m.stun&&abs(x)<r+5&&y>-(m.boss?30:17)&&y<19&&(m.dash||(!m.rock&&!m.wind&&!m.cool))){
    p.hp--;p.inv=1.35;p.hurt=.19;p.vx=(Math.sign(x)||1)*149;p.vy=-153
    p.ladder=p.floor=null;p.attack=0;shake=4;freeze=.07
    burst(p.x,p.y-14,12,[53,54,55],54)
    sound(245,37,.34,.085,'sawtooth')
    if(!p.hp)state='lost'
  }
}
function patrol(m,dt,x,y){
  let p=player
  let speed=0,near=abs(y)<27&&p.x>m.a-20&&p.x<m.b+20
  if(m.wind>0){
    m.wind=max(0,m.wind-dt)
    if(!m.wind){m.dash=.245;sound(146,55,.2,.04,'triangle')}
  }else if(m.dash>0){
    m.dash=max(0,m.dash-dt);m.cool=1.08
    speed=m.boss?262:m.winged?295:213
  }else if(near&&abs(x)<120){
    if(abs(x)>2)m.dir=Math.sign(x)
    if(abs(x)<(m.boss?84:67)&&!m.cool){
      m.wind=.48
      sound(100,230,.41,.023,'sawtooth')
    }else if(abs(x)>21)speed=37
  }else{
    if(m.x>=min(m.b,m.home+38))m.dir=-1
    if(m.x<=max(m.a,m.home-38))m.dir=1
    speed=m.winged?27:18
  }
  m.x=clamp(m.x+speed*m.dir*dt,m.a,m.b);m.stride+=speed*dt*.165
}
const allDone=()=>flies.every(f=>f.taken)&&monsters.every(m=>!m.hp)
function update(dt){
  if(freeze>0){freeze-=dt;return}
  time+=dt;shake=max(0,shake-dt*16)
  move(dt)
  for(let m of monsters)enemy(m,dt)
  for(let f of flies){
    if(f.taken)continue
    f.u=f.x+sin(time*1.71+f.i*4)*4
    f.v=f.y+cos(time*2.5+f.i)*3
    if(abs(player.x-f.u)<20&&abs(player.y-13-f.v)<27){
      f.taken=true;burst(f.u,f.v,19,[60,61,62,63],42,-12)
      chimes([659,988,1318])
      if(flies.filter(f=>f.taken).length%3===0)player.hp=min(5,player.hp+1)
    }
  }
  for(let b of particles){
    b.x+=dt*b.vx;b.y+=dt*b.vy;b.vy+=dt*b.g;b.life-=dt
  }
  particles=particles.filter(b=>b.life>0)
  const [exitX,exitY]=level.exit
  if(player.x>exitX-62)tracked=true
  if(state==='play'&&abs(player.x-exitX)<23&&player.y===exitY&&allDone()){
    state=level===belfry?'cleared':'won';chimes([392,494,587,784,988,1175,1568])
  }
  camera+= (clamp(player.x-287,0,level.width-W)-camera)*(1-Math.exp(-dt*6))
  cam=round(clamp(camera+shake*(rand()*2-1),0,level.width-W))
}
// Pixel lettering shares the same integer grid as the world.
const glyphs={
 A:'699F99',B:'E9E99E',C:'788887',D:'E9999E',E:'F8E88F',F:'F8E888',G:'788B97',H:'99F999',
 I:'722227',J:'111196',K:'9ACAA9',L:'88888F',M:'9FF999',N:'9DDB99',O:'699996',P:'E99E88',
 Q:'6999B7',R:'E99EA9',S:'78611E',T:'F22222',U:'999996',V:'999966',W:'999FF9',X:'996699',
 Y:'996222',Z:'F1248F',0:'699996',1:'262227',2:'69124F',3:'E1611E',4:'99F111',5:'F8E11E',
 6:'68E996',7:'F11244',8:'696996',9:'699716','/':'112448','-':'00F000','.':'000022'
}
function text(s,x,y,c=29,size=1,center=false){
  s=String(s)
  if(center)x-=round((s.length*6-2)*size/2)
  for(let ch of s){
    let g=glyphs[ch]
    if(g)for(let j=0;j<6;j++)for(let i=0;i<4;i++){
      if(parseInt(g[j],16)&8>>i)hud.box(x+i*size,y+j*size,size,size,c)
    }
    x+=6*size
  }
}
function panel(x,y,w,h){
  hud.box(x+2,y,w-4,h,35);hud.box(x,y+2,w,h-4,35)
  hud.box(x+2,y+1,w-4,h-2,1);hud.box(x+1,y+2,w-2,h-4,1)
  hud.box(x+3,y+1,w-6,1,5);hud.dot(x+1,y+1,39);hud.dot(x+w-2,y+1,39)
}
function heart(x,y,full){
  for(let j=0;j<8;j++){
    let w=[3,4,4,4,3,2,1,0][j]
    hud.box(x-w,y+j,2*w+1,1,full?(j<4?53:51):48)
  }
  hud.dot(x,y,1)
  hud.box(x-2,y+1,2,1,full?55:49);hud.dot(x-3,y+2,full?54:49)
}
function sigil(x,y,c){
  for(let d of [-1,1]){
    hud.line(x+d*2,y-1,x+d*5,y-4,c,2)
    hud.line(x+d,y+2,x+d*4,y+3,c)
    hud.line(x+d*4,y+2,x+d*2,y+1,c)
  }
  hud.oval(x,y,1,3,62);hud.dot(x,y-3,63)
}
function statusBar(){
  panel(11,10,89,18)
  for(let i=0;i<5;i++)heart(40+i*12,15,i<player.hp)
  for(let i=0;i<3;i++){
    let r=14-i
    hud.poly([1,38,32][i],21,19-r,21+r,19,21,20+r,21-r,19)
  }
  // Hood emblem
  hud.oval(21,19,7,7,4);hud.oval(21,20,6,5,0)
  hud.line(16,16,21,12,13);hud.line(21,12,26,16,10)
  hud.box(18,18,2,3,44);hud.box(23,18,2,3,44)
  hud.line(16,23,24,24,52,2)
  panel(11,32,51,16);sigil(21,40,60)
  text(String(flies.filter(f=>f.taken).length).padStart(2,'0'),31,37,62)
  text('/'+flies.length,44,37,25)
  panel(64,32,monsters.length>9?49:36,16)
  hud.oval(73,40,5,4,66);hud.box(69,36,2,2,66);hud.box(76,36,2,2,66)
  hud.box(69,39,9,4,0);hud.box(70,40,2,1,54);hud.box(75,40,2,1,54)
  text(monsters.filter(m=>!m.hp).length+'/'+monsters.length,81,37,26)
  for(let x of [583,607])panel(x,10,20,19)
  hud.box(588,18,4,4,25)
  hud.poly(25,589,19,594,15,594,25)
  if(muted){hud.line(596,18,599,21,53);hud.line(599,18,596,21,53)}
  else{hud.line(596,17,598,19,25);hud.line(598,20,596,22,25)}
  if(state==='pause')hud.poly(28,614,15,621,19,614,24)
  else for(let x of [614,619])hud.box(x,16,2,7,26)
}
function menu(){
  let pause=state==='pause',won=state==='won',cleared=state==='cleared'
  let h=pause?190:118,y=180-h/2
  for(let j=0;j<H;j+=2)for(let i=j%4;i<W;i+=4)hud.dot(i,j,1)
  panel(178,y,284,h)
  for(let x of [183,456])for(let v of [y+5,y+h-6])hud.oval(x,v,1,1,39)
  const title=pause?level.name.toUpperCase():cleared?'THE BELFRY AWAKENS':won?'THE CANYON GLOWS':'LIGHT EXTINGUISHED'
  text(title,320,y+18,44,2,true)
  if(pause){
    text('DEFEAT THE BROOD AND GATHER EVERY FIREFLY',320,y+43,62,1,true)
    text('THEN ENTER THE SHRINE TO THE EAST',320,y+55,25,1,true)
    let tips=[['A D  /  ARROWS','MOVE'],['W S  /  UP DOWN','CLIMB'],['S  /  DOWN','DROP THROUGH'],['SPACE  /  Z','JUMP'],['J  /  X  /  CLICK','SLASH'],['M  /  R','SOUND  /  RESTART']]
    for(let [i,[k,v]] of tips.entries()){
      text(k,209,y+78+i*13,27);text(v,331,y+78+i*13,14)
    }
    text('ESC  /  TAP TO RESUME',320,y+168,43,1,true)
  }else if(cleared){
    text('LEVEL 2  /  EMBER CANYON',320,y+46,55,1,true)
    text('WATCH FOR STIRRING STONES',320,y+61,25,1,true)
    text('SPACE  /  TAP TO CONTINUE',320,y+88,29,1,true)
  }else{
    text(won?'ALL '+(belfry.nests.length+canyon.nests.length)+' FIREFLIES HAVE RETURNED HOME':'YOUR FIREFLIES ARE SAFE',320,y+49,62,1,true)
    text(won?'SPACE  /  TAP TO PLAY AGAIN':'SPACE  /  TAP TO RETRY',320,y+84,29,1,true)
  }
}
function shrineLight(){
  let x=level.exit[0]-cam,y=level.exit[1]-43
  if(x>W+32)return
  if(allDone()){
    actors.oval(x,y+15,16,26,49)
    actors.oval(x,y+17,13,26,59)
    actors.oval(x,y+20,10,24,62)
    glow(x,y+13,56,true,6)
    for(let i=0;i<9;i++)actors.dot(x+sin(time*2+i)*17,y+43-(time*16+i*17)%62,63)
  }else{
    for(let i=0;i<flies.length;i++){
      let a=i*TAU/flies.length+time*.23
      actors.oval(x+cos(a)*14,y+sin(a)*14,1,1,flies[i].taken?61:35)
    }
    if(tracked){
      panel(177,52,286,22)
      text('RETURN WITH EVERY FIREFLY AND SLAY THE BROOD',320,60,29,1,true)
    }
  }
}
function guide(){
  if(!tracked)return
  let target=[...flies.filter(f=>!f.taken),...monsters.filter(m=>m.hp)]
    .sort((a,b)=>abs(a.x-player.x)-abs(b.x-player.x))[0]||{x:level.exit[0],y:level.exit[1]-43}
  let x=target.x-cam,y=target.y
  if(x<10||x>630){
    let d=x<10?-1:1
    x=320+d*(303+sin(time*5)*2)
    hud.poly(1,x+d*8,y,x-d*3,y-9,x-d*3,y+10)
    hud.poly(62,x+d*5,y,x-d,y-5,x-d,y+6)
  }
}
function draw(){
  for(let s of [air,details,actors,front,hud])s.clear()
  light.data.fill(0)
  scenery(time)
  shrineLight()
  for(let f of flies)if(!f.taken&&abs(f.x-cam-320)<345)firefly((f.u??f.x)-cam,f.v??f.y,time+f.i)
  for(let m of monsters)if(m.hp)drawMonster(m,time)
  drawPlayer(player,time)
  for(let b of particles)actors.line(b.x-cam,b.y,b.x-cam+b.vx*.024,b.y+b.vy*.024,b.c)
  guide();statusBar()
  if(state!=='play')menu()
  render(cam,time)
}
let previous=0,accumulator=0
function tick(now){
  let delta=min(.08,(now-previous)*.001)
  previous=now
  if(state==='play'){
    accumulator+=delta
    while(accumulator>=1/120&&state==='play'){update(1/120);accumulator-=1/120}
    if(state!=='play')accumulator=0
  }
  draw()
  requestAnimationFrame(tick)
}
start()
draw()
requestAnimationFrame(tick)

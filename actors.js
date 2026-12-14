'use strict'
// The cloth is sampled along its length. Motion travels from the pin to the hem.
function banner({x,y,w,h},time){
  const s=details
  x-=cam
  function drift(j){return (sin(j*.105-time*3+x)*2+sin(j*.25-time*4)*.8-2.6)*j/h}
  for(let j=1;j<h;j++){
    let u=x+drift(j)
    for(let i=0;i<w;i++){
      let a=i-w/2
      if(h-j<abs(a)*.8+sin(i*7)*2+((i+1)%7===0?4:0))continue
      let c=round(51+sin(i*1.1+j*.1-time*2)*.8-j/h*.8)
      if(i===0||i===w-1)c=49
      if(i===2||i===w-3)c=53
      if(j<4)c=49
      if(j===5)c=36
      if(abs(abs(a)+abs(j-h*.4)*.63-w*.26)<.65||abs(a)<1&&j>h*.36&&j<h*.56)c=40
      s.dot(u+i-floor(w/2),y+j,c)
    }
  }
}
function windmill(x,y,t){
  let s=details
  for(let i=0;i<4;i++){
    let a=t*.31+i*PI/2,u=cos(a),v=sin(a)
    const point=(r,w)=>[x+u*r-v*w,y+v*r+u*w]
    s.poly(5,...point(15,0),...point(69,0),...point(69,13),...point(19,8))
    for(let k=0;k<3;k++)s.line(...point(18,k*4),...point(68,k*6),k===2?8:4)
    for(let j=19;j<71;j+=6)s.line(...point(j,-1),...point(j,7+j/10),3)
    s.line(x-1,y-1,...point(73,-1),2,3)
    s.line(x,y,...point(73,0),36)
  }
  s.oval(x,y,8,8,2);s.oval(x,y,6,6,6);s.oval(x,y,3,3,35);s.dot(x-1,y-1,12)
}
function scenery(t){
  let s=details
  // Three loose flocks pass in front of the viaduct but behind the trees.
  for(let i=0;i<15;i++){
    let group=floor(i/5),j=i%5
    let x=780-((t*(22+group*4)+cam*.42+group*308+j*15)%1080)
    let y=78+group*26+sin(t*.96+i)*6+abs(j-2)*4
    let wing=sin(t*11+i*2)*2
    for(let k of [-1,1])air.line(x,y,x+3*k,y-wing,17)
  }
  for(let {x:u,y} of wheels)if(abs(u-cam-320)<410)windmill(u-cam,y,t)
  for(let f of flags)if(abs(f.x-cam-320)<345)banner(f,t)
  for(let {x:u,y} of smoke){
    let x=u-cam
    if(x<-8||x>690)continue
    for(let j=0;j<17;j++){
      let h=(j*4+t*14)%68,k=h/68
      let a=x-k*k*36+sin(t*2-k*7)*k*9
      let c=h<15?7:h<42?8:9
      let r=round((1-k)*(2+sin(j*4)+k*6))
      s.oval(a,y-h-2,r,r+1,c)
    }
  }
  for(let {x:u,y,r=26,p=6} of lamps){
    let x=u-cam
    if(x<-40||x>680)continue
    let flicker=sin(t*4+u)+.5*sin(t*14+u)
    glow(x,y,r+round(flicker*1.7),false,p)
    if(p===6)s.box(x-1,y-2,3,3,30)
  }
  for(let [u,y,h,phase] of flowers){
    let x=u-cam
    if(x<-20||x>660)continue
    let a=x+sin(phase+t*1.7)*h*.12+sin(phase)*3,v=y-h+sin(t*2+phase)*.6
    actors.line(x,y-1,a,v,14)
    actors.line(x,y-2,x-2,y-5,12)
    actors.oval(a,v,1,h>10?2:1,43)
    actors.box(a,v-1,1,2,31)
    glow(a,v,h>10?13:8,false,3)
  }
  for(let [u,y] of weeds){
    let x=u-cam
    if(x<-18||x>658)continue
    let push=clamp(1-abs(player.x-u)/19,0,1)*clamp(1-abs(player.y-y)/14,0,1)
    for(let j=-2;j<=2;j++){
      let k=sin(t*2.7+u*.06+j*.3)+sin(t*1.5-u*.05)
      let dx=j*3+k+push*Math.sign(u-player.x)*6,h=7-abs(j)+sin(u+j)*2
      actors.line(x+j,y,x+dx,y-h+push*3,10+j)
    }
  }
  for(let [u,y,len,c,rate] of tendrils){
    let x=u-round(cam*rate),layer=rate===1?actors:front
    if(x<-20||x>660)continue
    let px=x,py=y
    for(let j=3;j<=abs(len);j+=3){
      let k=j/abs(len),a=x+(sin(t*1.7-j*.07+u)*4+sin(t+u)*2+(len<0?sin(u)*11:0))*k*k,v=y+Math.sign(len)*j
      layer.line(px,py,a,v,c)
      if(j%6===0){
        let side=j%12?1:-1
        layer.line(a,v,a+side*2,v+Math.sign(len)*2,c,2)
      }
      px=a;py=v
    }
  }
  // Wind lifts dust across the canyon and carries spores through the forest.
  for(let i=0;i<138;i++){
    let near=i<24, k=near?1.25:.69
    let x=((i*237.33+cam*k+t*(near?13:4))%710)
    x=670-x+sin(i*13+t*.73)*11
    let y=(i*81.32+t*(near?10:3.7))%370+cos(t+i*3)*4
    if(near){
      if(level===canyon)front.line(x,y,x+3+sin(t*3+i)*2,y,i%3?11:14)
      else front.line(x,y,x+2*sin(t*4+i),y+1,i%3?9:13)
    }else if(sin(i*24+t*2.5)>-.36)s.dot(x,y,i%4?27:42)
  }
  for(let b of birds){
    let [u,y,start]=b
    if(start===undefined&&abs(player.x-u)<53&&abs(player.y-y)<38)b[2]=t
    let dt=start===undefined?0:t-start
    if(dt>3)continue
    let x=u-cam+dt*62,v=y-dt*104+dt*dt*7
    if(x<-20||x>660)continue
    let f=dt?sin(dt*25+u):0
    actors.oval(x,v-2,3,1,1)
    actors.line(x-1,v-2,x-5,v-1,1)
    actors.box(x+1,v-4,3,3,1)
    actors.dot(x+4,v-3,34)
    if(dt)actors.poly(1,x-2,v-2,x-6,v+f*7-2,x,v+f*5-2,x+2,v-1)
    else {actors.dot(x,v,1);actors.dot(x+2,v,1)}
  }
}
function firefly(x,y,t){
  let s=actors
  let r=round(18+3*sin(t*3))
  glow(x,y,r,true,7)
  for(let i=0;i<5;i++){
    let a=t*2+i*9,d=4+i*1.45
    if(sin(t*4+i)>-.35)s.dot(x+d*cos(a),y+.73*d*sin(a),i%2?60:62)
  }
  for(let dir of [-1,1]){
    let h=sin(t*23)*1.6-2
    s.line(x+dir,y-1,x+dir*4,y+h,60)
    s.dot(x+dir*3,y+h-1,61)
  }
  s.oval(x,y,3,2,60);s.oval(x,y,1,1,63);s.dot(x,y+3,60)
}
// Local coordinates face right. Anchor feet, hips, shoulders and hood separately.
function drawPlayer(p,t){
  let s=actors,x=round(p.x)-cam,y=round(p.y),d=p.dir
  let run=clamp(abs(p.vx)/132,0,1),air=!p.floor&&!p.ladder,climb=p.ladder
  let cycle=p.stride,step=sin(cycle),lift=cos(cycle)
  let swing=clamp((.32-p.attack)/.32,0,1),strike=sin(swing*PI)
  let lean=round(run*2+strike*4-(p.hurt>0?3:0))
  let bob=round((climb?sin(cycle*2):air?clamp(p.vy/135,-2,2):run?abs(step)*2:sin(t*3)*.7)+p.land*3+strike*2)
  if(p.floor)s.oval(x,y,10,1,3)
  if(p.inv>0&&floor(p.inv*15)%3===1)return
  const X=a=>x+d*a,Y=b=>y+b+bob
  function patch(c,...args){s.poly(c,...args.map((v,i)=>i%2?Y(v):X(v)))}
  // Scarf tails carry momentum through jumps and turns.
  for(let j=0;j<2;j++){
    let px=X(lean-3),py=Y(-14)
    for(let i=1;i<=16;i++){
      let k=i/16,q=t*(6+run*6)-k*5+j
      let a=X(lean-3-k*(12+run*11+air*6+strike*5-j*4))
      let v=Y(-14+k*(6+j*3-run*8-clamp(p.vy*.052,-7,14)-strike*6)+sin(q)*k*3)
      s.line(px,py,a,v,j?51:53,i<12?2:1)
      if(!j)s.line(px,py-1,a,v-1,i<8?54:52)
      px=a;py=v
    }
  }
  for(let side of [-1,1]){
    let stride=climb?side*step*2:air?side*4:step*run*side*7+strike*side*4
    let foot=climb?4+side*lift*4:air?side===1?3:6:max(0,lift*side*run*6)
    let fx=X(stride+(climb?side*4:0)),fy=y-round(foot)
    let kx=X(stride*.6+foot*.8),ky=Y(-5)-foot*.5
    s.line(x-2,Y(-9),kx-1,ky-1,0,4)
    s.line(kx-1,ky-1,fx-1,fy-3,1,3)
    s.box(fx-2,fy-2,5,2,0);s.box(fx-1,fy-3,3,1,side===1?66:4)
  }
  let tail=sin(t*7)+run*4+strike*4
  patch(0,lean-4,-16,lean+4,-16,6,-5,1,-3,-3,-5,-8-tail,-4,-6-tail,-7,-10-tail,-7)
  patch(64,lean-4,-15,lean+3,-15,4,-6,0,-5,-3,-7,-7-tail,-5,-4-tail,-8,-8-tail,-8)
  patch(1,lean,-14,lean+3,-13,4,-6,-2,-4)
  s.line(X(lean-4),Y(-14),X(-6-tail),Y(-8),66)
  s.line(X(-4),Y(-9),X(3),Y(-10),33,2);s.dot(X(2),Y(-10),39)
  // Sword swings follow an arc with a tapered afterimage.
  let ang=climb?1.7:p.attack>0?mix(-2.45,1.22,1-(1-swing)**2):.72+sin(cycle)*run*.5
  if(p.combo%2===0&&p.attack>0)ang=-ang
  let ax=X(lean+1),ay=Y(-11)
  if(p.attack>0&&swing>.07&&swing<.84){
    for(let i=0;i<38;i++){
      let a=ang-i*.048*(p.combo%2?1:-1),r=30-i*.27
      s.line(ax+d*cos(a)*(r-5+i*.125),ay+sin(a)*(r-5+i*.125),ax+d*cos(a)*r,ay+sin(a)*r,i<9?31:i<26?44:40)
      if(i<24)s.dot(ax+d*cos(a-.1)*(r+3),ay+sin(a-.1)*(r+3),30)
    }
    glow(ax+d*14,ay,26,false,3)
  }
  let hx=ax+d*(p.attack>0?cos(ang)*8:4),hy=ay+(p.attack>0?sin(ang)*8:2)
  if(climb){hx=X(5);hy=Y(-16+lift*5);s.line(X(-3),ay,X(-6),Y(-16-lift*5),1,3)}
  else{
    let length=p.attack>0?20:12,tx=hx+d*length*cos(ang),ty=hy+length*sin(ang)
    s.line(hx,hy,tx,ty,68,2);s.line(hx,hy,tx,ty,p.attack?31:70)
    s.line(hx-2*sin(ang)*d,hy+cos(ang)*2,hx+2*sin(ang)*d,hy-cos(ang)*2,39,2)
  }
  s.line(ax-1,ay-1,hx-1,hy-1,0,3);s.box(hx-1,hy-1,3,2,35)
  let a=X(lean),b=Y(-19)
  s.oval(a,b,7,7,0);s.oval(a,b-1,6,5,65)
  patch(1,lean+2,-25,lean-4,-25,lean-10,-19,lean-7,-19,lean-8,-16,lean+4,-14,lean+7,-21)
  s.line(X(lean-6),b-3,X(lean-3),b-6,67);s.box(a-2,b-6,5,1,68)
  s.line(X(lean+3),b-5,X(lean+6),b-3,66)
  if(!climb){
    s.oval(a+2*d,b+1,5,4,0)
    let blink=t%4.8>.12&&p.hurt<=0
    for(let i of [1,5]){
      s.box(X(lean+i),b+1,2,blink?3:1,41)
      if(blink)s.box(X(lean+i),b+1,2,2,45)
    }
  }
  s.line(X(lean-5),b+5,X(lean+4),b+6,50,2)
  s.line(X(lean-5),b+4,X(lean+4),b+5,53)
  s.box(X(lean-4),b+4,3,2,54)
}
function drawMonster(m,t){
  let x=round(m.x)-cam,y=m.y,d=m.dir,s=actors,k=m.boss?1.82:1
  if(x<-52||x>695)return
  if(m.rock)return drawRock(m,x,t)
  let phase=m.stride,ready=m.wind>0?1-m.wind/.48:0,leap=m.dash>0
  let cy=y-round((11+sin(t*4+m.home)*1.2+sin(phase*2)*1.2-4*ready+(leap?4:0))*k)
  let ink=m.flash>0?63:0,red=m.wind>0?55:53
  s.oval(x,y,15*k,1,3)
  if(m.winged){
    cy-=round((8+sin(t*5)*3)*(leap?0:1))
    for(let side of [-1,1]){
      let u=x+side*20,v=cy-9+sin(t*23)*10
      s.poly(ink,x,cy,u,v,u-side*5,v+9,x+side*8,cy+4)
      s.poly(50,x+side*7,cy-2,u-side*2,v+2,u-side*6,v+8)
      s.line(x+side*10,cy-3,u-side*3,v+1,52)
      s.line(x+side*3,cy+6,x+side*8,cy+10,ink,2)
      s.line(x+side*8,cy+10,x+side*5,cy+14+sin(t*7),ink)
    }
  }
  if(m.boss){
    for(let side of [-1,1]){
      let u=x+side*15
      s.poly(ink,x,cy-7,u,cy-10,u+side*3,cy-32,x+side*7,cy-21,x,cy-35)
      s.line(u,cy-26,u-side*3,cy-16,50,2)
      s.line(x,cy-29,x,cy-20,53)
      let a=x+side*29,b=cy-12+sin(t*5)*3-11*ready
      s.line(u,cy-4,a-2,b-3,ink,6)
      s.poly(ink,a-6,b,a+6,b,a+side*11,b+18,a+side*9,b+26,a+side*4,b+16)
      for(let i=0;i<3;i++)s.line(a+side*i*2,b+4*i,a+side*(5+i*2),b+4*i-2,red)
    }
  }
  if(!m.winged)for(let i=0;i<6;i++){
    let dir=i%2?1:-1,q=phase+i*2.6
    let foot=x+(dir*(18-i*1.5+ready*5)+cos(q)*3)*k
    let fy=y-(max(0,sin(q))*4+(leap?4:0))*k
    let knee=x+(dir*(13-i*.67)+cos(q)*2)*k,ky=cy-(6-i)*k
    s.line(x,cy,knee-k,ky,ink,4*k)
    s.line(knee-k,ky,foot-k,fy-4*k,ink,3*k)
    s.line(foot,fy-3*k,foot-dir*2*k,fy,ink,k)
    s.oval(knee,ky+k,3*k,3*k,ink)
    s.line(knee-2*k,ky-k,knee+k,ky-2*k,65,k)
    s.dot(knee,ky,red)
  }
  for(let i=-2;i<=2;i++){
    let u=x+i*4*k,v=cy+abs(i)*2*k
    s.poly(ink,u-4*k,v,u-(4+sin(t*3+i)*2)*k*d,v-(13-abs(i)*2)*k,u+4*k,v)
    s.line(u-k*d,v-6*k,u-2*k*d,v-9*k,50,k)
  }
  s.oval(x,cy,11*k,9*k,ink)
  s.oval(x-d*2*k,cy-3*k,8*k,5*k,m.flash?30:64)
  s.oval(x+d*4*k,cy+1*k,8*k,6*k,ink)
  for(let i=0;i<2;i++){
    let a=x+d*(2+i*6)*k
    s.line(a-2*d*k,cy-i*k,a,cy+k,red,2*k)
    s.box(a,cy,2*k,k,55)
    s.line(a,cy+4*k,a+d*k,cy+7*k,68,k)
  }
  for(let i=0;i<4;i++)s.box(x-d*(i*2)*k,cy-(4+i%2)*k,k,k,51)
  if(m.wind>0){
    glow(x,cy,round(17*k),true,4)
    s.line(x-8*k,cy,x+17*k,cy,54)
    s.dot(x+8*d*k,cy,31)
  }
  if(m.hp<m.maxHp||m.boss){
    let w=round(22*k)
    s.box(x-w/2-1,y-(m.boss?35:m.winged?42:28)*k,w+2,4,1)
    s.box(x-w/2,y-(m.boss?35:m.winged?42:28)*k+1,round(w*m.hp/m.maxHp),2,53)
  }
}

// A split stone shell opens over a bright core as it pushes out of the sand.
function drawRock(m,x,t){
  const s=actors,y=round(m.y),ink=m.flash?63:0
  let rise=m.wind?1-m.wind/.42:m.dash?1:min(1,m.cool*5)
  if(!rise){
    s.poly(1,x-13,y+1,x-8,y-6,x+2,y-8,x+10,y-5,x+13,y+1)
    s.line(x-8,y-5,x+2,y-7,10)
    s.line(x+2,y-7,x+8,y-5,7)
    for(let d of [-1,1])s.box(x+d*4-1,y-3,3,1,55)
    return
  }
  if(m.wind)x+=round(sin(t*67)*1.5)
  const v=y-4-round(9*rise)
  s.oval(x,m.ground,13,2,3)
  if(rise>.4){
    for(let d of [-1,1]){
      let u=x+d*(m.dash?11:7)
      s.line(x+d*4,v+4,u,y-5,ink,3)
      s.box(u-3,y-5,7,5,ink)
      s.box(u-2,y-4,4,2,7)
    }
  }
  s.poly(ink,x-13,v+3,x-10,v-5,x-4,v-9,x+6,v-8,x+12,v-2,x+13,v+4,x+6,v+6,x-8,v+6)
  s.poly(7,x-11,v,x-5,v-7,x+4,v-7,x+10,v-2,x+4,v-3,x,v,x-6,v-3)
  s.poly(10,x-10,v-2,x-5,v-7,x+1,v-7,x-3,v-4)
  s.line(x-5,v-7,x+2,v-7,13)
  s.line(x+3,v-6,x+1,v-4,2)
  s.line(x+1,v-4,x+3,v-1,2)
  for(let d of [-1,1]){
    let u=x+d*5+m.dir*2
    s.line(u+d*2,v,u-d,v+2,53,2)
    s.box(u-1,v+1,3,rise>.2?3:1,m.wind?31:55)
    if(!m.dash){
      let a=x+d*10
      s.poly(3,a-6,y+1,a-1,y-5,a+2,y-6,a+6,y+1)
      s.line(a-2,y-4,a+2,y-6,10)
    }
  }
  if(m.wind){
    glow(x,v,21,false,5)
    for(let i=0;i<7;i++)s.box(x-13+i*4,y-(t*26+i*3)%12,2,2,12)
  }
  if(m.hp<m.maxHp){
    s.box(x-11,v-16,22,4,1)
    s.box(x-10,v-15,round(20*m.hp/m.maxHp),2,53)
  }
}

'use strict'
const belfry={
  name:'The Hollow Belfry',width:2300,draw:drawBelfry,
  spawn:[158,205],exit:[2162,202],
  checkpoints:[[702,225],[949,181],[1297,217],[1817,245],[2100,202]],
  platforms:[
    [0,2300,319], [0,270,205], [346,603,191], [420,539,116],
    [668,847,225],[786,895,145],[930,1185,181],[1110,1230,254],
    [1288,1444,217],[1382,1500,135],[1530,1715,176],
    [1788,1907,245],[1880,2030,167],[2092,2300,202]
  ],
  ladders:[[101,205,319],[390,191,319],[520,116,191],[725,225,319],[818,145,225],
    [1151,181,254],[1202,254,319],[1340,217,319],[1418,135,217],
    [1668,176,319],[1823,245,319],[1943,167,319],[2220,202,319]],
  nests:[
    [238,184],[309,113],[348,294],[438,95],[777,300],[864,121],
    [1000,157],[1183,228],[1304,196],[1464,111],[1570,298],[1776,294],[1905,141],[2049,87],[2247,177]
  ],
  homes:[[536,191,408,581],[744,319,675,889,'winged'],[1103,181,977,1160],
    [1372,217,1305,1424,'winged'],[1609,319,1480,1735],[1940,167,1897,2011],[2175,202,2110,2270,'boss']]
}
let level,platforms,ladders,sky,far,trees,ruins,terrain,frame
const flags=[],lamps=[],flowers=[],weeds=[],tendrils=[],smoke=[],wheels=[],birds=[]
function loadWorld(next){
  if(level===next)return
  level=next
  document.title='Wickfall • '+level.name
  seed=25471
  platforms=level.platforms.map(([a,b,y])=>({a,b,y}))
  ladders=level.ladders
  for(let list of [flags,lamps,flowers,weeds,tendrils,smoke,wheels,birds])list.length=0
  const span=rate=>W+Math.ceil((level.width-W)*rate)
  sky=new Surface(max(900,span(.1)))
  far=new Surface(max(1180,span(.28)))
  trees=new Surface(max(1660,span(.58)))
  ruins=new Surface(level.width)
  terrain=new Surface(level.width)
  frame=new Surface(max(2600,span(1.14)))
  level.draw()
  setPalette(level.palette)
  for(let [name,s] of Object.entries({sky,far,trees,ruins,terrain,frame}))texture(name,s)
}
function cable(s,x,y,u,v,drop,c,w=1){
  let n=Math.ceil(abs(u-x)/3),a=x,b=y
  for(let i=1;i<=n;i++){
    let t=i/n,xx=mix(x,u,t),yy=mix(y,v,t)+drop*4*t*(1-t)
    s.line(a,b,xx,yy,c,w);a=xx;b=yy
  }
}
function hang(s,x,y,len,c,leaves=true){
  let u=x
  for(let i=0;i<len;){
    let h=min(len-i,int(3,8)),v=u+int(-1,1)
    s.line(u,y+i,v,y+i+h,c)
    if(leaves&&rand()<.75){
      let d=choose([1,-1])
      s.line(u+d,y+i+1,u+2*d,y+i+3,c)
      s.dot(u+d,y+i+2,c)
    }
    i+=h;u=v
  }
}
function clump(s,x,y,w,h,c){
  s.oval(x,y,w,h,c)
  for(let i=0;i<w*1.6;i++){
    let a=rand()*TAU,r=.8+rand()*.4
    let u=x+cos(a)*w*r,v=y+sin(a)*h*r
    s.oval(u,v,int(1,4),int(0,3),c)
    s.box(u+int(-6,6),v+int(-4,4),int(1,3),int(1,2),c)
  }
}
function limb(s,x,y,u,v,r,t,c,bend=0){
  let px=x,py=y,pr=r
  for(let i=1;i<=12;i++){
    let k=i/12,xx=mix(x,u,k),yy=mix(y,v,k)+4*k*(1-k)*bend,rr=mix(r,t,k)
    s.poly(c,px,py-pr,px,py+pr,xx,yy+rr,xx,yy-rr)
    px=xx;py=yy;pr=rr
  }
}
function tree(s,x,w,c,bias,detail){
  let sway=rand()*7
  const axis=y=>x+sin(y/71+sway)*w*.44+(180-y)*bias
  for(let j=0;j<(detail?4:6);j++){
    let y=int(10,340),u=axis(y),d=choose([-1,1]),l=int(37,93)
    let v=u+d*l,h=y-int(14,95)
    limb(s,u,y,v,h,w*.32,1,c,int(4,23))
    limb(s,u+d*l*.5,(y+h)/2+7,v+d*24,h+28,w*.11,0,c,6)
    if(rand()<.45)clump(s,v,h,int(13,39),int(4,10),c)
    if(detail)for(let k=0;k<6;k++)hang(s,v+int(-18,18),h,int(6,48),c)
  }
  let noise=0
  for(let y=0;y<H;y++){
    noise=clamp(noise+rand()-.5,-3,3)
    let r=w*(.44+y*y*.000002)+noise
    s.box(axis(y)-r,y,r*2,1,c)
    if(detail){
      s.box(axis(y)-r,y,w*.12,1,c+1)
      for(let k=0;k<3;k++)s.box(axis(y)+(k*.26-.25)*r+sin(y/34+k)*4,y,1+sin(y/19+k)*2,1,c+1)
    }
  }
}
function arch(s,x,y,r,b,c){
  s.box(x-r,y,r*2,b-y,c)
  s.oval(x,y,r,r,c)
}
function spire(s,x,y,r,c){
  s.box(x-r,y,r*2,360-y,c)
  s.box(x-r-3,y-3,r*2+6,5,c)
  s.poly(c,x-r-5,y-3,x-r*.5,y-12,x,y-r*2.8,x+r*.5,y-12,x+r+5,y-3)
  s.line(x,y-r*3.4,x,y,c)
  s.box(x-2,y-r*2.8,5,3,c)
  s.box(x-r-2,y+23,r*2+4,5,c)
  for(let u=x-r+3;u<x+r-3;u+=7)arch(s,u,y+10,2,y+19,c+2)
}
// Masonry, woodwork and brass fixtures
function stone(s,x,y,w,h,c){
  s.box(x,y,w,h,c)
  s.box(x+1,y,w-2,1,c+1)
  s.box(x+w-2,y+1,2,h-1,max(1,c-1))
  s.box(x,y,1,1,max(1,c-2))
  for(let j=0;j<w/4;j++)s.box(x+int(1,w-4),y+int(1,h-2),int(1,3),1,c+int(-1,1))
}
function brick(s,x,y,w,h,c){
  s.box(x,y,w,h,c-2)
  for(let j=y;j<y+h;j+=8){
    for(let i=x;i<x+w;){
      let n=min(x+w-i,int(11,23))
      if(n>4)stone(s,i,j,n-1,7,c+int(-1,0))
      i+=n
    }
  }
}
function timber(x,y,w,h,c=5){
  ruins.box(x,y,w,h,2)
  ruins.box(x+1,y,w-2,h,c)
  ruins.box(x+1,y,1,h,c+2)
  for(let j=y+6;j<y+h;j+=int(25,48)){
    ruins.box(x-1,j,w+2,4,3);ruins.box(x-1,j,w+2,1,c+1)
    ruins.dot(x+2,j+1,c+3)
  }
}
function beam(x,y,u,v,w=4){
  ruins.line(x,y,u,v,2,w)
  ruins.line(x+1,y,u+1,v,6,max(1,w-2))
  ruins.line(x,y,u,v,8)
}
function lantern(x,y,h){
  let s=ruins
  s.line(x,y-h,x,y,2)
  s.box(x-3,y-5,7,10,2);s.box(x-4,y-4,9,1,36)
  s.box(x-2,y-2,5,6,47);s.box(x-1,y-2,3,5,44)
  s.box(x-3,y+4,7,1,37);s.dot(x,y+6,2)
  lamps.push({x,y})
}
function flag(x,y,w,h){
  ruins.line(x-w/2-5,y,x+w/2+4,y,3,2)
  ruins.line(x-w/2-3,y,x+w/2+3,y,37)
  flags.push({x,y,w,h})
}
function cog(s,x,y,r,c){
  for(let i=0;i<12;i++){
    let a=TAU*i/12
    s.line(x+cos(a)*(r-2)-1,y+sin(a)*(r-2)-1,x+cos(a)*(r+2)-1,y+sin(a)*(r+2)-1,c,3)
    if(i%2===0)s.line(x,y,x+cos(a)*r,y+sin(a)*r,c,2)
  }
  s.ring(x,y,r-1,c,2)
  s.oval(x,y,3,3,c)
}
function moss(s,x,y,w,c){
  for(let i=0;i<w;i+=int(2,6)){
    let h=int(1,4)
    s.oval(x+i,y,int(2,6),h,c-2)
    s.oval(x+i,y-1,int(2,5),h-1,c)
    s.box(x+i-1,y-h,int(1,4),1,c+int(1,2))
    if(rand()<.2)hang(s,x+i,y,int(3,17),c-2)
  }
}
function roof(x,y,r,h){
  let s=ruins
  s.line(x,y-h-13,x,y,3,2)
  s.oval(x+.5,y-h-6,2,2,38)
  for(let j=0;j<h;j++){
    let t=j/h,w=r*(.14+.79*sin(t*PI*.48)**.71+.12*t**10)
    for(let i=-round(w);i<=w;i++){
      let a=i/w,k=(a*6+6)%1
      let c=clamp(round(6-2.6*a+sin(a*5)*.35+sin(j/3)*.55),3,10)
      if(k<.08)c=3
      else if(k<.18)c+=2
      if(j%7===6)c-=1
      if(rand()<.04)c++
      s.dot(x+i,y-h+j,c)
    }
  }
  s.box(x-5,y-h,11,3,5)
  s.box(x-5,y-h,11,1,38)
  s.box(x-r-3,y,r*2+7,6,3)
  s.box(x-r-3,y,r*2+7,2,8)
  for(let u=x-r;u<x+r;u+=8)s.box(u,y+3,3,5,5)
  moss(s,x-r,y-1,r*.48,10);moss(s,x+r*.4,y,r*.6,8)
}
function clockTower(x,y){
  let s=ruins
  brick(s,x-39,y-121,78,121,5)
  for(let k of [-1,1]){
    timber(x+k*35-5,y-123,10,124,5)
    s.box(x+k*34-7,y-115,14,6,3)
    s.box(x+k*34-7,y-114,14,2,7)
  }
  for(let i=-1;i<=1;i++){
    arch(s,x+i*17,y-46,7,y,2)
    arch(s,x+i*17,y-46,5,y,3)
    s.box(x+i*17-1,y-49,2,47,1)
  }
  s.oval(x,y-97,24,24,2)
  for(let i=0;i<24;i++){
    let a=i*PI/12
    s.oval(x+cos(a)*22,y-97+sin(a)*22,2,2,int(5,8))
  }
  s.oval(x,y-97,20,20,4)
  s.ring(x,y-97,19,37)
  s.ring(x,y-97,16,9)
  s.oval(x,y-97,14,14,33)
  for(let i=0;i<12;i++){
    let a=i*PI/6
    s.line(x+cos(a)*12,y-97+sin(a)*12,x+cos(a)*14,y-97+sin(a)*14,41)
  }
  s.line(x,y-97,x-6,y-104,40,2);s.line(x,y-97,x+11,y-103,43)
  s.oval(x,y-97,2,2,42)
  lamps.push({x,y:y-97,r:29,p:3})
  roof(x,y-120,47,35)
  flag(x-35,y-70,17,49)
  lantern(x,y-30,32)
  for(let i of [-1,1]){
    beam(x+i*52,y-69,x+i*33,y-45)
    cable(s,x+i*33,y-118,x+i*56,y-74,9,2)
  }
}
function boiler(x,y){
  let s=ruins
  brick(s,x-33,y-37,67,37,5)
  for(let i of [-1,1]){
    let h=i===1?53:69
    timber(x+i*22-5,y-h,11,h,34)
    for(let j=0;j<3;j++){
      s.box(x+i*22-7,y-h+j*13,15,4,3)
      s.box(x+i*22-7,y-h+j*13,15,1,36)
    }
    smoke.push({x:x+i*22,y:y-h})
  }
  s.oval(x,y-33,20,20,4)
  s.oval(x-2,y-34,17,17,6)
  for(let i=-17;i<=17;i+=6)s.line(x+i,y-34,x+i*.45,y-50,4,2)
  s.box(x-21,y-35,43,35,3)
  stone(s,x-19,y-33,39,16,34)
  arch(s,x,y-24,8,y,2)
  arch(s,x,y-24,6,y-12,47)
  for(let i=-4;i<6;i+=3)s.box(x+i,y-27,1,14,42)
  s.box(x-8,y-20,17,2,3)
  s.box(x-23,y-12,47,4,4);s.box(x-23,y-12,47,1,36)
  s.ring(x+22,y-13,9,36);cog(s,x+22,y-13,6,7)
  lamps.push({x,y:y-21,r:34,p:4})
  moss(s,x-19,y-36,18,10)
}
function mill(x,y){
  let s=ruins
  brick(s,x-26,y-100,52,100,5)
  for(let i=-2;i<=2;i++)timber(x+i*12-3,y-100,6,101)
  beam(x-26,y-3,x+21,y-57);beam(x+21,y-3,x-26,y-57)
  roof(x,y-99,35,23)
  wheels.push({x,y:y-76})
  lantern(x+19,y-21,24)
  flag(x-25,y-37,12,35)
}
function crane(x,y,d){
  let s=ruins
  timber(x-6,y-29,12,29)
  beam(x,y-17,x+55*d,y-60,5)
  beam(x,y-33,x+55*d,y-60,4)
  cable(s,x,y-49,x+68*d,y-67,6,2)
  beam(x,y-48,x,y-14,3)
  beam(x+51*d,y-58,x+69*d,y-66,4)
  s.box(x-12,y-27,26,19,3)
  stone(s,x-10,y-25,23,15,6)
  cog(s,x,y-17,7,3)
  s.oval(x,y-17,2,2,36)
  lantern(x+63*d,y-40,23)
  birds.push([x+41*d,y-53],[x+52*d,y-59])
}
function underpass(x,y,w){
  let s=ruins
  brick(s,x,y,w,319-y,4)
  arch(s,x+w/2,286,33,322,2)
  arch(s,x+w/2,287,29,322,4)
  for(let i=-26;i<28;i+=6)timber(x+w/2+i-3,288-sqrt(780-i*i),6,64,3)
  for(let i=0;i<=16;i++){
    let a=i*Math.PI/16
    stone(s,x+w/2+cos(a)*33-3,283-sin(a)*33,7,7,int(4,5))
  }
  for(let u of [x+1,x+w-11]){
    timber(u,y,11,319-y)
    stone(s,u-3,309,17,10,5)
    beam(u,y+16,u===x+1?u-31:u+31,y,5)
  }
  for(let i=0;i<3;i++)cable(s,x-9,y+3,x+w+13,y+12,int(28,72),2)
  lantern(x+w/2,278,28)
}
function shrine(x,y){
  let s=ruins
  brick(s,x-43,y-83,86,83,5)
  arch(s,x,y-46,28,y,2)
  arch(s,x,y-46,24,y,0)
  for(let d of [-1,1]){
    timber(x+d*35-6,y-90,13,90,7)
    for(let k=0;k<3;k++)stone(s,x+d*35-9,y-82+k*35,19,9,7)
    lantern(x+d*34,y-34,36)
    flag(x+d*48,y-75,13,45)
  }
  roof(x,y-87,56,49)
  s.ring(x,y-43,20,35)
  s.ring(x,y-43,17,36)
}
// The walkable edge is the single source of truth for art and collisions.
function platform({a,b,y}){
  let s=terrain,w=b-a,t=y===319?54:w<133?11:18
  s.box(a,y,w,t,2)
  if(y===319)brick(s,a,y+9,w,43,4)
  for(let x=a;x<b;){
    let n=min(b-x,int(9,26))
    if(n>4)stone(s,x,y,n-1,t===11?8:int(11,18),int(4,6))
    x+=n
  }
  if(y!==319){
    for(let x=a+4;x<b-4;x+=int(4,13)){
      let k=int(2,13)
      s.poly(2,x-4,y+8,x+6,y+8,x,y+t+k)
      if(rand()<.55)hang(s,x,y+t-3,int(8,46),choose([1,2,3]))
      if(rand()<.19)tendrils.push([x,y+t,int(12,41),2,1])
    }
    s.box(a+1,y+9,w-2,2,3)
  }
  for(let x=a;x<b;x+=int(4,13)){
    let k=int(3,7),c=int(6,10)
    s.oval(x,y+3,k,int(2,6),c-2)
    s.oval(x-1,y+1,k,3,c)
    if(rand()<.36)hang(s,x,y+4,int(2,t),c-3)
  }
  for(let x=a;x<b;x++){
    let v=sin(x/17)+sin(x/8)+cos(x/43),c=clamp(round(11+v+int(-1,2)),8,15)
    s.box(x,y,1,int(1,4),c-2)
    s.box(x,y+int(-1,0),1,int(1,2),c)
    if(rand()<.32)s.dot(x,y+int(3,8),c-1)
    if(rand()<.29)s.line(x,y,x+int(-2,2),y-int(1,4),c-1)
    if(rand()<.085){
      let r=int(1,4)
      s.oval(x,y-1,r,r-1,c-5);s.box(x-1,y-r,2,1,c)
    }
  }
  for(let x=a+7;x<b-5;x+=int(17,54)){
    weeds.push([x,y])
    for(let i=0;i<8;i++){
      let d=int(-9,9),h=int(2,8)
      s.line(x,y,x+d,y-h,int(6,11));s.dot(x+d,y-h,int(11,15))
    }
  }
}
function fern(x,y){
  for(let d of [-1,1])for(let j=0;j<4;j++){
    let u=x+int(5,16)*d,v=y-int(4,17),a=x,b=y,c=int(7,10)
    for(let i=0;i<6;i++){
      let t=(i+1)/6,xx=mix(x,u,t),yy=mix(y,v,t)-t*(1-t)*12
      ruins.line(a,b,xx,yy,c)
      ruins.line(xx,yy,xx+d*2,yy-2,c+2)
      ruins.line(xx,yy,xx+d*3,yy+1,c)
      a=xx;b=yy
    }
  }
}
function pipes(x,y){
  for(let j=0;j<2;j++){
    let u=x+8*j,k=y-65+11*j
    ruins.box(u,k,7,y-k,2)
    ruins.box(u+1,k,4,y-k,34)
    ruins.box(u+1,k,1,y-k,36)
    ruins.box(u,k,31,6,2)
    ruins.box(u+1,k+1,30,2,34);ruins.box(u+1,k+1,30,1,36)
    for(let h=k+9;h<y;h+=20)stone(ruins,u-1,h,9,4,5)
    ruins.box(u+23,k-1,3,8,5)
  }
  cog(ruins,x+6,y-14,9,3)
  cog(ruins,x+5,y-15,7,34)
  ruins.oval(x+5,y-15,2,2,38)
}
function drawLadders(rail=7,rung=9){
  for(let [x,y,v] of ladders){
    for(let u of [x-5,x+5]){
      terrain.box(u-1,y-2,3,v-y+3,2);terrain.box(u-1,y-2,1,v-y+3,rail)
      terrain.box(u-1,y-2,3,2,12)
    }
    for(let j=y+2;j<v;j+=6){
      terrain.box(x-5,j,11,3,2);terrain.box(x-5,j,11,1,rung)
      terrain.box(x-4,j+1,9,1,5)
    }
  }
}
function drawBelfry(){
  // Backlit canopy. The shafts change width and brightness with depth.
  for(let y=0;y<H;y++)for(let x=0;x<sky.w;x++){
    let q=x+y*.36
    let a=cos((q-362)*.012)
    sky.dot(x,y,clamp(round(25+a*2.7-y/105+1.8*sin(q/77)),19,29))
  }
  for(let x=0;x<920;x+=int(28,65))tree(sky,x,int(9,30),int(21,24),rand()*.25-.12,false)
  for(let x=0;x<920;x+=int(80,130))tree(sky,x,int(20,57),int(19,21),rand()*.4-.2,false)
  for(let y=0;y<H;y++)for(let x=0;x<sky.w;x++){
    let q=x+y*.41,f=(q+20)%464
    let ray=f>290&&f<425?2:f>220&&f<267?1:0
    if(f>336&&f<364||f>279&&f<284||f>430&&f<444)ray++
    let m=clamp((1-abs(f-340)/211)*1.3,0,1)
    let value=sky.data[y*sky.w+x]
    sky.dot(x,y,min(29,round(mix(value,28,m*.54)+ray*(1-y/520))))
  }
  seed=2740546472
  for(let x=0;x<1200;x+=int(85,160)){
    spire(far,x,int(62,185),int(7,16),int(18,21))
    if(rand()>.35)spire(far,x+23,int(120,180),9,19)
  }
  for(let x=0;x<far.w;x++){
    let y=168+sin(x/128)*15,dx=x%91-45
    far.box(x,y,1,abs(dx)>38?200:62-sqrt(38*38-dx*dx),18)
    far.box(x,y+4,1,2,19)
    if(x%13===0)far.box(x,y-8,3,9,18)
    far.dot(x,y-7,18)
    if(rand()<.1)hang(far,x,y+22,int(6,42),18,false)
  }
  for(let x=0;x<far.w;x+=int(150,242))tree(far,x,int(19,41),int(18,20),rand()*.34-.17,true)
  seed=3729612148
  for(let x of [42,608,856,1200,1490,1600])tree(trees,x,int(58,101),choose([6,7,8,16]),rand()*.47-.25,true)
  seed=2924089556
  for(let x=0;x<trees.w;x+=int(170,340)){
    let y=int(140,280)
    limb(trees,x-25,y,x+275,y-int(30,160),8,2,17,28)
    cable(trees,x-19,y-78,x+219,y-143,51,16)
    for(let i=0;i<12;i++)hang(trees,x+int(-18,38),y-6,int(9,46),16)
  }
  seed=333413053
  for(let x=0;x<trees.w;x+=int(8,45)){
    let y=int(324,362)
    clump(trees,x,y,int(12,50),int(5,24),choose([7,8,16]))
    trees.box(x-23,y,45,62,7)
  }
  for(let p of platforms.slice(1)){
    let {a,b,y}=p
    if(b-a<130)continue
    for(let x of [a+17,b-22]){
      timber(x,y,8,319-y)
      beam(x,y+41,x+(x===a+17?41:-41),y+7,5)
    }
    for(let i=0;i<4;i++)cable(ruins,a+int(5,30),y+6,b-int(5,26),y+9,int(16,60),2,i===3?2:1)
  }
  for(let [a,y,b,v] of [[241,211,364,198],[582,200,691,229],[827,231,964,190],[1221,261,1310,225],[1691,182,1809,252],[2010,170,2110,207]]){
    for(let i=0;i<3;i++)cable(ruins,a,y,b,v,12+i*9,2)
  }
  for(let [a,y,b,v,sag] of [[-30,19,80,45,26],[66,-3,443,68,55],[113,-35,449,69,34],[510,65,710,0,53],[530,118,823,103,45],[820,105,1078,55,51],[1130,67,1470,-40,67],[1397,77,1690,39,43],[1970,82,2180,96,42]]){
    cable(ruins,a,y,b,v,sag,4)
    cable(ruins,a,y+1,b,v,sag*.82,6)
    for(let t=.09;t<.99;t+=.12){
      let x=mix(a,b,t),h=mix(y,v,t)+sag*4*t*(1-t)
      if(rand()<.57)hang(ruins,x,h,int(2,20),5,false)
    }
  }
  underpass(425,191,111);underpass(967,181,108);underpass(1554,176,95)
  clockTower(481,191);clockTower(1590,176)
  boiler(44,205);crane(702,225,1);boiler(614,319)
  mill(1052,181);boiler(1094,319);crane(1320,217,-1)
  mill(1962,167);boiler(2056,319);shrine(2162,202)
  flag(74,132,17,48);timber(65,120,4,85)
  lantern(199,255,40);lantern(798,277,46);lantern(1393,276,54);lantern(1977,224,54)
  for(let [x,y] of [[18,319],[63,319],[404,319],[753,319],[793,319],[933,181],[1222,319],[1570,319],[1898,167],[2247,319]]){
    cog(ruins,x,y-7,11,5)
    for(let i=0;i<4;i++){
      let u=x+int(-35,30),r=int(5,12)
      ruins.oval(u,y-3,r,r,5)
      ruins.oval(u-1,y-5,r-2,r-2,7);moss(ruins,u-r*.6,y-r-2,r,9)
    }
  }
  for(let p of platforms)platform(p)
  drawLadders()
  for(let [x,y] of [[9,205],[119,205],[220,205],[259,205],[352,191],[414,191],[562,191],[493,116],[151,319],[316,319],[551,319],[671,225],[822,225],[859,145],[896,319],[965,181],[1133,181],[1177,254],[1261,319],[1365,217],[1471,135],[1508,319],[1545,176],[1699,176],[1810,245],[1892,167],[1934,319],[2098,202],[2250,202]]){
    for(let i=0;i<int(3,6);i++)flowers.push([x+int(-7,7),y,int(5,18),rand()*TAU])
  }
  for(let [x,y] of [[201,205],[252,205],[599,191],[384,319],[753,225],[884,145],[1165,181],[1479,135],[2009,167]])birds.push([x,y-2])
  // Near-black shapes frame the bright openings. Only the edges overlap the player plane.
  for(let x=0;x<frame.w;x++){
    let depth=5+sin(x*.022)*10+cos(x*.042)*5+cos(x*.011)*22+sin(x*.08)*3
    if(x<117)depth+=32*(1-x/117)
    if(depth>0){
      frame.box(x,0,1,depth+int(0,4),2)
      if(rand()<.13){
        clump(frame,x,depth,9,int(3,9),2)
        if(rand()<.72)hang(frame,x,depth,int(7,44),2)
        if(rand()<.36)tendrils.push([x,depth,int(22,70),2,1.14])
      }
    }
    let h=13+8*sin(x/24)+7*cos(x/67)+int(-1,4)
    frame.box(x,H-h,1,h,2)
    if(rand()<.04)clump(frame,x,H-h,12,6,2)
  }
  for(let x=0;x<frame.w;x+=int(170,310)){
    cable(frame,x,-10,x+int(90,173),-9,int(20,64),2,2)
    cable(frame,x-10,-7,x+115,-6,int(25,59),2)
  }
  for(let x of [0,647,1100,1727,2052,2503]){
    for(let i=0;i<21;i++){
      let u=x+int(-46,46),y=int(323,353)
      frame.line(u,360,u+int(-9,9),y,2,2)
      clump(frame,u,y+6,int(4,15),int(3,10),2)
      tendrils.push([u,y+5,-int(9,30),2,1.14])
    }
  }

  // Uneven mats of moss break up the masonry. Fine tips hang past the fascia.
  seed=19035
  for(let {a,b,y} of platforms){
    for(let x=a+1;x<=b-5;x+=int(33,79)){
      if(ladders.some(([u])=>abs(x-u)<13))continue
      let w=min(int(6,21),b-x)
      for(let i=0;i<w;i++){
        let depth=round((.3+sin(i*PI/w))*int(2,8))
        let c=int(7,9)
        terrain.box(x+i,y+2,1,depth,c-2)
        terrain.box(x+i,y,1,int(1,5),c+1)
        terrain.box(x+i,y-1,1,int(1,3),c+int(2,5))
        if(rand()<.25)hang(terrain,x+i,y+depth,int(4,16),c-3)
      }
    }
    for(let x=a+3;x<b-3;x+=int(7,22)){
      let w=min(int(4,11),b-x)
      terrain.box(x,y,w,1,choose([12,14,15,39]))
      terrain.box(x,y+1,w-2,1,10)
    }
  }
  for(let p of [[9,319],[91,319],[263,319],[413,191],[572,191],[640,319],[753,225],[840,319],[1012,181],[1222,319],[1345,319],[1430,217],[1761,319],[2012,167],[2107,202],[2252,319]])fern(...p)
  for(let x of [419,961,1547])pipes(x,319)
  for(let [x,y] of [[355,319],[844,319],[1098,181],[1776,319],[2259,202]]){
    for(let i=0;i<2;i++){
      let u=x+17*i,v=y-17
      ruins.box(u,v,17,17,2)
      stone(ruins,u+1,v+1,15,15,34)
      ruins.line(u+3,v+3,u+13,v+13,36,2)
      ruins.line(u+3,v+13,u+13,v+3,35,2)
      ruins.box(u+1,v,15,1,37)
    }
  }
  for(let [x,y] of [[66,205],[570,191],[813,145],[975,181],[1293,217],[1690,176],[2100,202]]){
    moss(terrain,x,y+4,10,9)
    hang(terrain,x,y+7,22,6)
  }
  // Supporting struts and loose cables below the two small landings.
  for(let [x,y] of [[787,145],[1384,135]]){
    beam(x+6,y+10,x+48,y+78,5)
    timber(x+42,y+9,9,73,5)
    for(let j=0;j<3;j++)cable(ruins,x+6,y+10,x+91,y+11,12+j*7,2)
  }
  for(let x of [92,157,396,568,754,1290,1359,1643,1866,2094]){
    let h=int(13,53)
    frame.line(x,0,x,h,2)
    for(let j=0;j<h;j+=5)frame.box(x-1,j,3,2,2)
    frame.oval(x,h,2,2,2)
    if(rand()<.6)tendrils.push([x,h,int(9,23),2,1.14])
  }
}

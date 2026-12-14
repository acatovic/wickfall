'use strict'
const canyon={
  name:'Ember Canyon',width:5520,draw:drawCanyon,
  // Keep the shared metal, cloth, firefly and character colours.
  palette:[
    '150f14','1d1317','28191a','35201e','442820','532f24','653a2a','7b4530',
    '925235','ab633c','c37442','d88c50','e7a45e','efb66f','f8c880','ffdb94',
    '934339','a84b39','bd583c','d56745','e57850','f38d5a','ffa466','ffb676',
    'ffc884','ffd796','ffe3aa','ffecbd','fff1ca','fff6dc'
  ],
  spawn:[126,211],exit:[5410,190],
  checkpoints:[[440,197],[990,319],[1080,225],[1448,183],[1780,242],[2030,319],
    [2370,211],[2650,174],[3030,160],[3390,319],[3720,218],[4110,192],
    [4350,319],[4480,235],[4770,175],[5070,218],[5300,190]],
  platforms:[
    [0,5520,319],[0,318,211],[397,675,197],[498,646,112],
    [760,928,244],[1008,1250,225],[1160,1340,143],[1420,1650,183],
    [1730,1980,242],[1830,2010,159],[2070,2255,199],
    [2340,2530,211],[2620,2790,174],[2710,2900,98],
    [2990,3230,160],[3140,3380,242],[3460,3600,185],
    [3680,3880,218],[3800,3980,136],[4070,4310,192],
    [4450,4680,235],[4520,4650,152],[4740,4960,175],
    [5040,5200,218],[5280,5520,190]
  ],
  ladders:[
    [80,211,319],[447,197,319],[530,112,197],[801,244,319],[1080,225,319],
    [1190,143,225],[1480,183,319],[1780,242,319],[1910,159,242],[2120,199,319],
    [2370,211,319],[2660,174,319],[2750,98,174],[3180,160,242],[3300,242,319],
    [3510,185,319],[3720,218,319],[3830,136,218],[4140,192,319],
    [4480,235,319],[4570,152,235],[4780,175,319],[5120,218,319],[5310,190,319]
  ],
  nests:[
    [258,189],[365,122],[611,90],[713,295],[899,220],[1020,293],
    [1122,203],[1303,121],[1565,161],[1691,294],[1862,219],[1978,136],
    [2214,177],[2280,294],[2485,186],[2840,77],[2946,295],
    [3074,137],[3340,220],[3568,161],[3650,294],[3936,115],[4212,168],
    [4397,295],[4617,129],[4840,293],[4910,153],[5168,195],[5475,168]
  ],
  homes:[
    [555,197,470,650,'rock'],[884,319,780,971,'rock'],[1132,225,1040,1210],
    [1570,183,1450,1620,'winged'],[1880,242,1750,1950,'rock'],
    [2180,319,2080,2280,'rock'],[2475,211,2375,2510],[2840,98,2730,2880,'rock'],
    [3110,160,3010,3200,'winged'],[3518,319,3430,3640,'rock'],
    [3930,136,3820,3960,'rock'],[4220,192,4100,4290],[4570,235,4500,4660,'rock'],
    [4890,175,4760,4940,'winged'],[5140,218,5060,5180,'rock'],[5410,190,5340,5490,'boss']
  ]
}

// Cut stepped sandstone columns from a broad base. Narrow ledges catch the sun.
function mesa(s,x,y,r,c){
  const lean=int(-10,10),bands=[]
  for(let i=0;i<9;i++)bands.push([rand()*.93,int(2,9)])
  let drift=0
  for(let j=y;j<H;j++){
    let t=(j-y)/(H-y)
    drift=clamp(drift+int(-1,1),-3,3)
    let w=round(r*(.67+.32*t+2.7*t**3))+(j-y<9?3:0)+drift
    let u=round(x+lean*t),shade=bands.some(([k,h])=>t>=k&&(t-k)*(H-y)<h)
    s.box(u-w,j,2*w,1,shade?c+1:c)
    s.box(u-w,j,w*.35,1,shade?c+2:c+1)
    if(w>10)s.box(u+w*.42,j,w*.13,1,max(16,c-1))
    if(j===y)s.box(u-w,j,2*w,1,c+2)
  }
}
function sunset(){
  const sun=432
  for(let y=0;y<H;y++)for(let x=0;x<sky.w;x++){
    let d=Math.hypot(x-sun,y-107)
    let c=19+min(5,y/30)+max(0,3.8-d/48)
    sky.dot(x,y,floor(c+((x%2+y%2)%2)*.09))
  }
  for(let i=0;i<34;i++){
    let x=int(0,sky.w),y=int(7,138),c=round(20+y/30)
    for(let j=0;j<11;j++){
      let u=x+int(-82,32),h=int(1,4)
      sky.box(u,y-h-int(0,4),int(13,94),h,c)
      sky.box(u+9,y+int(0,3),int(7,59),1,c+2)
    }
  }
  sky.oval(sun,107,41,41,30)
  for(let y of [101,115,119,128,136,141]){
    sky.box(sun-int(44,76),y,int(95,132),y>124?2:1,26)
  }
  for(let x=0;x<sky.w;x+=int(40,94))mesa(sky,x,int(139,212),int(8,39),22)
  for(let x=-22;x<far.w;x+=int(155,292)){
    let y=int(88,162)
    mesa(far,x,y,int(21,62),20)
    mesa(far,x+49,y+int(16,52),int(6,17),19)
    mesa(far,x+72,y+int(26,66),int(4,10),19)
  }
  for(let x=0;x<far.w;x++){
    let y=209+sin(x/44)*14+cos(x/28)*7+sin(x/150)*19
    far.box(x,y,1,H,21)
    far.box(x,y+3,1,3,22)
  }
  // Wind-scoured ridges across the valley floor.
  for(let i=0;i<140;i++){
    let x=int(0,far.w),y=int(244,315)
    far.box(x,y,int(14,68),1,22)
    far.box(x+8,y+2,int(4,17),1,20)
  }
  // Broken natural bridges and solitary pinnacles on the nearer canyon wall.
  for(let x of [26,780,1430,2150,2970,3440]){
    let y=int(87,148),r=int(62,98)
    for(let i=-r;i<=r;i++){
      let top=y+floor(i*i/350)+int(-1,1)
      let h=abs(i)/r
      let bottom=y+35+r*(1-sqrt(1-h*h))
      trees.box(x+i,top,1,bottom-top,17)
      trees.box(x+i,top,1,4,19)
      trees.box(x+i,bottom-8,1,9,16)
    }
    for(let d of [-1,1]){
      mesa(trees,x+d*r,y+int(-27,5),int(20,41),17)
      mesa(trees,x+d*(r+32),y+int(22,76),int(10,20),16)
    }
  }
  for(let x=0;x<trees.w;x+=int(45,111)){
    let y=int(246,300)
    mesa(trees,x,y,int(11,39),16)
    if(rand()<.5)cactus(trees,x,y,int(24,54),16)
  }
}
function cactus(s,x,y,h,c){
  let w=round(h/8)
  s.box(x-w/2,y-h,w,h,c)
  s.oval(x,y-h,w/2,w/2,c)
  s.box(x-w/2+1,y-h,1,h,c+1)
  for(let d of [-1,1]){
    let u=x+d*2*w,v=y-h*(d===1?.6:.38)
    s.line(x,v,u,v-w,c,w-1)
    s.line(u,v-w,u,v-h*.24,c,w-1)
    s.oval(u+w/2-1,v-h*.24,w/2-1,w/2-1,c)
    s.line(u+1,v-w,u+1,v-h*.24,c+1)
  }
}
// Interlocking facets with a sunlit lip, fractured seams and darker undersides.
function crag(s,x,y,w,h,c){
  let a=x+round(w*.18),b=x+w-round(w*.24),v=y+round(h*.45)
  s.poly(c-2,x,v,a,y,b,y+2,x+w,v,x+w-3,y+h-2,a,y+h,x,y+h*.7)
  s.poly(c,x,v,a,y,b,y+2,b-3,v+1,a+1,y+h-3)
  s.poly(c+1,x,v,a,y,b,y+2,a+4,v)
  s.line(a,y,b,y+1,c+2)
  s.line(b,y+2,b-3,v+1,c-1)
  for(let i=0;i<w/6;i++)s.box(x+int(3,w-4),y+int(3,h-3),int(1,3),1,c-1)
}
function ledge({a,b,y}){
  const s=terrain
  if(y===319)s.box(a,y,b-a,H-y,2)
  for(let x=a;x<b;){
    let w=min(b-x,int(23,54)),h=y===319?51:int(20,35)
    s.box(x,y,w,14,2)
    if(w>6){
      crag(s,x,y+4,w,h,4)
      crag(s,x,y+4,w,int(11,17),6)
      for(let i=0;i<6;i++){
        let u=x+int(3,w-4),v=y+int(11,19)
        s.box(u,v,min(x+w-u,int(2,9)),1,int(3,6))
        s.dot(u-1,v-2,8)
      }
    }
    x+=w
  }
  for(let x=a;x<b;){
    let w=min(b-x,int(7,22))
    s.box(x,y,w,6,6)
    if(w>7)crag(s,x,y,w,int(8,13),int(7,9))
    s.box(x,y,w,1,int(11,14))
    s.box(x,y+1,w-2,int(1,3),10)
    x+=w
  }
  for(let x=a+5;x<b-6;x+=int(6,19)){
    let r=int(1,4)
    s.oval(x,y-1,r,r-1,7);s.box(x-r+1,y-r,r+1,1,12)
    s.dot(x+4,y-2,14)
    if(rand()<.14)weeds.push([x,y])
  }
}
// A suspended shade cloth with a frayed edge and gold stitching.
function awning(x,y,w,h){
  for(let u of [x,x+w]){
    timber(u-3,y-h-8,7,h+8)
    ruins.box(u-4,y-h-5,9,2,38)
  }
  let sag=round(w*.1)
  cable(ruins,x,y-h,x+w,y-h,sag,2,2)
  for(let i=0;i<w;i++){
    let t=i/w,v=y-h+4*sag*t*(1-t),len=11+round(7*sin((i%16)*PI/16))
    let c=floor(i/16)%2?50:51
    ruins.box(x+i,v+1,1,len+int(-1,1),c)
    ruins.box(x+i,v+4,1,2,53)
    ruins.dot(x+i,v+len-2,40)
  }
  lantern(x+10,y-22,h-27)
  flag(x+w,y-h+4,11,h-10)
}
function sunGate(x,y){
  shrine(x,y)
  for(let d of [-1,1]){
    let u=x+d*64
    brick(ruins,u-8,y-104,16,104,6)
    stone(ruins,u-11,y-108,22,6,8)
    ruins.poly(38,u-7,y-108,u,y-132,u+7,y-108)
    cable(ruins,u,y-106,x,y-137,21,35,2)
  }
  ruins.oval(x,y-130,18,18,2)
  for(let i=0;i<16;i++){
    let a=i*PI/8
    ruins.line(x+cos(a)*15,y-130+sin(a)*15,x+cos(a)*24,y-130+sin(a)*24,39,2)
  }
  ruins.ring(x,y-130,15,40,2)
  ruins.oval(x,y-130,10,10,44)
  lamps.push({x,y:y-130,r:38,p:5})
}
function drawCanyon(){
  seed=82641
  sunset()
  for(let {a,b,y} of platforms.slice(1)){
    for(let x of [a+16,b-20]){
      timber(x-3,y,8,319-y)
      beam(x,y+53,x+(x===a+16?48:-48),y+10)
    }
    cable(ruins,a+15,y+10,b-19,y+10,int(34,55),2,2)
    if(b-a>190)lantern(a+43,y+47,33)
    if(y<180)birds.push([b-22,y-2])
  }
  for(let [x,y,w] of [[16,211,82],[511,197,122],[1030,225,91],[1471,183,114],
    [1840,242,99],[2394,211,82],[3034,160,104],[3751,218,92],[4489,235,108],[4791,175,127]]){
    awning(x,y,w,int(49,64))
  }
  for(let [x,y,d] of [[296,211,1],[855,244,1],[1770,242,-1],[2508,211,1],[3210,160,1],[3896,136,1],[5060,218,-1]])crane(x,y,d)
  for(let [x,y] of [[463,319],[1525,319],[2140,319],[2640,319],[3505,319],[4150,319],[4820,319]]){
    underpass(x-51,y-113,102)
    pipes(x-55,y)
  }
  for(let [x,y] of [[812,244],[2114,199],[3290,242],[4278,192],[5090,218]])mill(x,y)
  for(let [a,y,b,v] of [[290,154,526,103],[859,186,1040,161],[1460,134,1770,183],
    [2495,155,2740,93],[3210,102,3510,174],[3896,78,4250,106],[4570,170,4840,120]]){
    cable(ruins,a,y,b,v,60,2)
    for(let t=.08;t<.96;t+=.07){
      let x=mix(a,b,t),h=mix(y,v,t)+240*t*(1-t)
      ruins.poly(choose([50,52,38]),x-5,h,x+5,h,x-2,h+int(9,18))
    }
  }
  sunGate(...canyon.exit)
  for(let p of platforms){
    ledge(p)
    for(let x=p.a+int(8,60);x<p.b-10;x+=int(80,170)){
      if(ladders.some(([u])=>abs(x-u)<16)||abs(x-canyon.exit[0])<81)continue
      if(rand()<.38)cactus(ruins,x,p.y,int(22,56),5)
      else{
        for(let i=0;i<5;i++)ruins.poly(6+i%3,x-4,p.y,x+8*i-16,p.y-int(8,25),x+4,p.y)
        flowers.push([x,p.y,int(17,28),rand()*TAU])
      }
    }
  }
  drawLadders(10,13)
  for(let x=0;x<frame.w;x+=int(11,28)){
    let y=348+sin(x/39)*8+cos(x/83)*7
    crag(frame,x,y,int(28,56),35,3)
    if(rand()<.08)cactus(frame,x,y+6,int(19,38),2)
  }
  for(let x=0;x<frame.w;x+=int(490,940)){
    for(let i=-5;i<=5;i++){
      let u=x+i*34,h=int(32,62)-abs(i)*6
      crag(frame,u,-31,62,h+31,3)
      if(rand()<.45)hang(frame,u+29,h-14,int(18,50),2,false)
    }
    cable(frame,x+91,-9,x+284,-11,46,2,2)
  }
}

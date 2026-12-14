'use strict'
// Every surface stores one palette index per texel. 255 is a hole in a layer.
const W=640, H=360, EMPTY=255
const baseColors = [
  '0e1012','161719','1b1c1c','20211f','272722','302f27','38372c','42412f',
  '4c4b35','58563b','646141','716e47','807c4f','928b56','a59a60','b8ac70',
  '4b4c38','595a42','66664a','747353','80805d','8f8c67','9f9971','ada67c',
  'bbb185','cabc8d','d8c998','e3d5a4','ede0af','f6ebbf','fff4d2','fffbee',
  '2c251f','392f24','483a2a','59472f','695437','81683f','987948','ae8b50',
  'c59e5a','dcb464','f0cb72','ffdf86','ffed9c','fff4b5','91502c','ce7737',
  '361e21','522526','6e2d2c','8c3630','ab4234','cf5740','ed7750','ffab56',
  '4b2430','713142','97394e','c04a64','e95a81','ff81a6','ffb3c7','ffe3df',
  '202428','2c3031','404443','585b51','777968','989b81','bfc5a6','eaf0d9'
]
let colors
const {sin,cos,abs,min,max,round,floor,sqrt,PI}=Math, TAU=2*PI
const clamp=(n,l,h)=>min(h,max(n,l)), mix=(a,b,t)=>a+(b-a)*t
let seed=25471
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function int(a,b){return a+floor(rand()*(b-a+1))}
function choose(a){return a[int(0,a.length-1)]}
class Surface {
  constructor(w=W,h=H){
    this.w=w; this.h=h; this.data=new Uint8Array(w*h); this.clear()
  }
  clear(){this.data.fill(EMPTY)}
  dot(x,y,c){
    x=round(x); y=round(y)
    if(x>=0&&x<this.w&&y>=0&&y<this.h)this.data[x+y*this.w]=c
  }
  box(x,y,w,h,c){
    x=round(x); y=round(y)
    let a=max(0,x), b=min(this.w,x+round(w)), d=min(this.h,y+round(h))
    if(a>=b)return
    for(let i=max(y,0)*this.w;i<d*this.w;i+=this.w)this.data.fill(c,i+a,i+b)
  }
  line(x,y,u,v,c,width=1){
    let steps=max(1,Math.ceil(max(abs(u-x),abs(v-y))))
    for(let i=0;i<=steps;i++){
      let a=mix(x,u,i/steps),b=mix(y,v,i/steps)
      if(width===1)this.dot(a,b,c)
      else this.box(a,b,width,width,c)
    }
  }
  oval(x,y,w,h,c){
    w=max(0,round(w)); h=max(0,round(h))
    for(let j=-h;j<=h;j++){
      let r=round(w*sqrt(1-j*j/(h*h||1)))
      this.box(x-r,y+j,r*2+1,1,c)
    }
  }
  poly(c,...p){
    let lo=H,hi=0,edges=[]
    for(let i=1;i<p.length;i+=2){lo=min(lo,p[i]);hi=max(hi,p[i])}
    for(let y=max(0,Math.ceil(lo));y<=hi;y++){
      edges.length=0
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        let a=p[i+1],b=p[j+1]
        if((a>y)!=(b>y))edges.push(round(mix(p[i],p[j],(y-a)/(b-a))))
      }
      edges.sort((a,b)=>a-b)
      for(let i=0;i<edges.length;i+=2)this.box(edges[i],y,edges[i+1]-edges[i]+1,1,c)
    }
  }
  ring(x,y,r,c,w=1){
    for(let i=0;i<r*7;i++)this.box(x+cos(i/r)*r,y+sin(i/r)*r,w,w,c)
  }
}
const canvas=document.querySelector('canvas')
const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false})
if(!gl){canvas.replaceWith('Wickfall needs WebGL2. Enable hardware acceleration in your browser.');throw Error('WebGL2 unavailable')}
const program=gl.createProgram()
function shader(type,source){
  const s=gl.createShader(type)
  gl.shaderSource(s,'#version 300 es\n'+source); gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s)
}
shader(gl.VERTEX_SHADER,`
void main(){
  vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
  gl_Position=vec4(p,0.,1.);
}`)
shader(gl.FRAGMENT_SHADER,`
precision highp float;
precision highp int;
precision highp usampler2D;
uniform usampler2D sky,far,air,trees,ruins,details,terrain,actors,frame,front,hud,light;
uniform sampler2D palette;
uniform int scroll;
uniform float seconds;
uniform bool shafts;
out vec4 pixel;
uint sampleAt(usampler2D layer,ivec2 p,float speed){
  p.x+=int(round(float(scroll)*speed));
  int width=textureSize(layer,0).x;
  if(p.x<width)return texelFetch(layer,p,0).r;
  return texelFetch(layer,ivec2(p.x%width,p.y+360*(p.x/width)),0).r;
}
void over(inout uint base,uint top){if(top<255u)base=top;}
void main(){
  ivec2 p=ivec2(gl_FragCoord.x,360.-gl_FragCoord.y);
  uint c=sampleAt(sky,p,shafts?0.10:0.065);
  // Stepped bands slip across the backlit trunks as the canopy shifts.
  float ray=float(p.x)+round(float(scroll)*0.10)+float(p.y)*0.41;
  float d=mod(ray+5.*sin(seconds*0.62+ray*0.04),174.);
  if(shafts && (d<9. || (d>24. && d<28.)))c=min(c+1u,29u);
  over(c,sampleAt(far,p,0.28));
  over(c,texelFetch(air,p,0).r);
  over(c,sampleAt(trees,p,0.58));
  over(c,sampleAt(ruins,p,1.));
  over(c,texelFetch(details,p,0).r);
  over(c,sampleAt(terrain,p,1.));
  over(c,texelFetch(actors,p,0).r);
  int l=int(texelFetch(light,p,0).r);
  uint rim=sampleAt(frame,p,1.14);
  over(rim,texelFetch(front,p,0).r);
  over(rim,texelFetch(hud,p,0).r);
  if(rim<255u){ c=rim;l=0; }
  pixel=texelFetch(palette,ivec2(int(c),l),0);
}`)
gl.linkProgram(program)
if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
gl.useProgram(program)
gl.disable(gl.DITHER)
gl.pixelStorei(gl.UNPACK_ALIGNMENT,1)
const uploads=[],units=new Map()
const maxWidth=gl.getParameter(gl.MAX_TEXTURE_SIZE)
function texture(name,s,moving=false){
  let unit=units.get(name)
  if(unit!==undefined){
    gl.activeTexture(gl.TEXTURE0+unit)
    uploadTexture(name,s)
    return
  }
  unit=units.size
  units.set(name,unit)
  gl.activeTexture(gl.TEXTURE0+unit)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.uniform1i(gl.getUniformLocation(program,name),unit)
  for(let param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.NEAREST)
  uploadTexture(name,s)
  uploads.push(moving?()=>{
    gl.activeTexture(gl.TEXTURE0+unit)
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,s.w,s.h,gl.RED_INTEGER,gl.UNSIGNED_BYTE,s.data)
  }:null)
}
// Stack wide scenery in strips on devices with a smaller texture limit.
function uploadTexture(name,s){
  if(s.w<=maxWidth){
    const pal=name==='palette'
    gl.texImage2D(gl.TEXTURE_2D,0,pal?gl.RGB8:gl.R8UI,s.w,s.h,0,pal?gl.RGB:gl.RED_INTEGER,gl.UNSIGNED_BYTE,s.data)
    return
  }
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R8UI,maxWidth,Math.ceil(s.w/maxWidth)*H,0,gl.RED_INTEGER,gl.UNSIGNED_BYTE,null)
  gl.pixelStorei(gl.UNPACK_ROW_LENGTH,s.w)
  for(let x=0;x<s.w;x+=maxWidth){
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,x/maxWidth*H,min(maxWidth,s.w-x),H,gl.RED_INTEGER,gl.UNSIGNED_BYTE,s.data,x)
  }
  gl.pixelStorei(gl.UNPACK_ROW_LENGTH,0)
}
// Quantize all light responses once. Even overlapping glows resolve to a palette entry.
function setPalette(landscape=[]){
  gl.uniform1i(gl.getUniformLocation(program,'shafts'),landscape.length===0)
  colors=[...landscape,...baseColors.slice(landscape.length)].map(h=>h.match(/../g).map(v=>parseInt(v,16)))
  const lut=new Surface(72*3,16)
  for(let l=0;l<16;l++)for(let i=0;i<72;i++){
    let pink=l>=8,n=l%8
    let goal=pink?[255,86,144]:[255,188,76]
    let strength=[0,.045,.095,.17,.29,.46,.68,.9][n]
    let target=colors[i].map((v,k)=>min(255,v+goal[k]*strength))
    let best=Infinity,idx=i
    for(let j=0;j<72;j++){
      let d=colors[j].reduce((sum,v,k)=>sum+(v-target[k])**2,0)
      if(d<best){best=d;idx=j}
    }
    // Bright haze needs a coloured rim for a pink light to remain legible.
    if(pink&&i>=21&&i<=29&&n>=4)idx=n>4?62:63
    if(i<=1||i>=60&&i<=63||i===31||i===30)idx=i
    lut.data.set(colors[idx],l*216+i*3)
  }
  texture('palette',{w:72,h:16,data:lut.data})
}
const air=new Surface(), details=new Surface(), actors=new Surface(), front=new Surface(), hud=new Surface(), light=new Surface()
for(let [name,s] of Object.entries({air,details,actors,front,hud,light}))texture(name,s,true)
const scrollLocation=gl.getUniformLocation(program,'scroll')
const clockLocation=gl.getUniformLocation(program,'seconds')
function render(x,t){
  gl.uniform1f(clockLocation,t)
  for(let upload of uploads)if(upload)upload()
  gl.uniform1i(scrollLocation,x)
  gl.drawArrays(gl.TRIANGLES,0,3)
}
function glow(x,y,r,pink=false,power=6){
  x=round(x);y=round(y)
  for(let j=max(0,y-r);j<=min(H-1,y+r);j++){
    for(let i=max(0,x-r);i<=min(W-1,x+r);i++){
      let d=((i-x)**2+(j-y)**2)/(r*r)
      if(d>=1)continue
      let a=Math.ceil(power*(1-sqrt(d))**2)
      if((light.data[j*W+i]&7)<a)light.data[j*W+i]=a+(pink?8:0)
    }
  }
}

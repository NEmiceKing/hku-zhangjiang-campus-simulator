import {equipment} from './sports.js'
import crest from './crest.jpg'
import gallery from './gallery.jpg'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {person} from './people.js'
export const spaces=[
 ['CDS-1 · 展厅',10,17,6],['普通教室',11,12,3],['阶梯教室',15,16,6],
 ['1F · 大堂与餐厅',21,16,3],['2F · 台球厅与健身房',24,16,3],
 ['3F · 开放学习空间',18,14,3],['4F · 会议室',12,10,3],['5F · 自习室',16,13,3]
]
const pi=Math.PI,black=0x24282d,graphite=0x43464b,oak=0xe0b683,walnut=0x583732,white=0xf3f3ef,green=0x154f4a,chrome=0x969ea3
const cube=new T.BoxGeometry(),round=new T.SphereGeometry(.5,14,10),cylinder=new T.CylinderGeometry(.5,.5,1,20),soft=new RoundedBoxGeometry(1,1,1,2,.13),shade=new T.CylinderGeometry(.31,.5,1,24)
const cache=new Map()
export function room(id){
 if(cache.has(id))return cache.get(id)
 let [title,w,d,h]=spaces[id],W=w/2,D=d/2,scene=new T.Scene(),colliders=[],batches=new Map(),lights=[]
 const lecture=id===1||id===2,tier=id===2
 function piece(geo,c,x,y,z,a,b,e,rx=0,ry=0,rz=0,glow=false){
 let k=geo.id+'-'+glow
 if(!batches.has(k))batches.set(k,{geo,glow,items:[]})
 const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(a,b,e))
 batches.get(k).items.push([m,new T.Color(c)])
 }
 const box=(...a)=>piece(cube,...a),pad=(...a)=>piece(soft,...a),ball=(...a)=>piece(round,...a),bar=(...a)=>piece(cylinder,...a)
 const bulb=(c,x,y,z,a,b,e)=>piece(cube,c,x,y,z,a,b,e,0,0,0,true)
 function light(x,y,z,c,p,range=7){let l=new T.PointLight(c,p,range);l.position.set(x,y,z);scene.add(l);lights.push(l)}
 const shadowMap=document.createElement('canvas');shadowMap.width=shadowMap.height=96
 const sc=shadowMap.getContext('2d'),fade=sc.createRadialGradient(48,48,0,48,48,48)
 fade.addColorStop(0,'#0007');fade.addColorStop(.55,'#0004');fade.addColorStop(1,'#0000')
 sc.fillStyle=fade;sc.fillRect(0,0,96,96)
 const shadowMaterial=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowMap),transparent:true,depthWrite:false})
 const shadowGeometry=new T.PlaneGeometry(1,1)
 function shadow(x,z,a,b,y=0){
 const obj=new T.Mesh(shadowGeometry,shadowMaterial);obj.rotation.x=-pi/2;obj.scale.set(a,b,1);obj.position.set(x,y+.007,z);scene.add(obj)
 }
 function solid(x,z,a,b){shadow(x,z,a*1.43+.56,b*1.5+.53,level(z));colliders.push([x-a/2,z-b/2,x+a/2,z+b/2])}
 function wall(c,x,y,z,a,b,e){box(c,x,y,z,a,b,e);solid(x,z,a,e)}
 function ring(x,y,z,r,c,t=.025){
 const g=new T.TorusGeometry(r,t,8,84)
 piece(g,c,x,y,z,1,1,1,0,0,0,true)
 }
 function photo(url,x,y,z,a,b,u,v,du,dv){
 let tex=new T.TextureLoader().load(url)
 tex.colorSpace=T.SRGBColorSpace;tex.repeat.set(du,dv);tex.offset.set(u,v);tex.anisotropy=8
 const img=new T.Mesh(new T.PlaneGeometry(a,b),new T.MeshBasicMaterial({map:tex}))
 img.position.set(x,y,z);scene.add(img)
 }
 function drawing(x,y,z,a,b,paint){
 const cv=document.createElement('canvas');cv.width=1152;cv.height=Math.round(1152*b/a)
 const ctx=cv.getContext('2d');ctx.scale(cv.width/1152,cv.height/648);paint(ctx)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 let m=new T.Mesh(new T.PlaneGeometry(a,b),new T.MeshBasicMaterial({map}))
 scene.add(m);m.position.set(x,y,z)
 return fn=>{fn(ctx);map.needsUpdate=true}
 }
 function screen(x,y,z,a,b){
 pad(black,x,y,z,a+.1,b+.1,.105)
 return drawing(x,y,z+.055,a,b,ctx=>{
 ctx.fillStyle='#e5ecf6';ctx.fillRect(0,0,1152,648)
 ctx.fillStyle='#16494d';ctx.fillRect(0,0,1152,78);ctx.fillStyle='white';ctx.font='bold 33px system-ui';ctx.fillText('CDS    /    SEMESTER  1',48,52)
 ctx.fillStyle='#2c5061';ctx.font='bold 60px system-ui';ctx.fillText('Lecture',62,187)
 ctx.lineWidth=6;ctx.strokeStyle='#456782'
 for(let [a,b] of [[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]]){
 const nodes=[[576,251],[349,374],[803,374],[234,511],[464,511],[688,511],[918,511]]
 ctx.beginPath();ctx.moveTo(...nodes[a]);ctx.lineTo(...nodes[b]);ctx.stroke()
 }
 for(let [i,[x,y]] of [[576,251],[349,374],[803,374],[234,511],[464,511],[688,511],[918,511]].entries()){
 ctx.fillStyle=i<3?'#216e71':'#d79d41';ctx.beginPath();ctx.arc(x,y,37,0,pi*2);ctx.fill()
 ctx.fillStyle='white';ctx.font='bold 32px system-ui';ctx.fillText(String(i+1),x-10,y+12)
 }
 })
 }
 function chair(x,z,y=0,c=0x457784,s=1){
 shadow(x,z,.91,.81,y);pad(c,x,y+.46,z,.47,.064,.43)
 pad(c,x,y+.687,z+s*.205,.475,.39,.058,-s*.11)
 for(let a of [-1,1])for(let b of [-1,1])bar(chrome,x+a*.19,y+.22,z+b*.157,.025,.44,.025,-b*.092,0,a*.055)
 }
 function desk(x,z,a,b,y=0,col=oak){
 box(col,x,.738+y,z,a,.048,b);solid(x,z,a,b)
 for(let s of [-1,1]){
 let u=x+s*(a/2-.09)
 box(chrome,u,y+.37,z,.057,.71,.1)
 box(chrome,u,y+.052,z,.067,.044,b-.04)
 for(let k of [-1,1])bar(black,u,y+.023,z+k*(b/2-.075),.049,.044,.049)
 }
 }
 function laptop(x,z,y=.77){
 pad(chrome,x,y,z,.32,.016,.216);box(black,x,y+.106,z-.119,.316,.205,.014,-.14)
 bulb(0xd9e4ef,x,y+.11,z-.095,.296,.163,.009)
 for(let i=0;i<7;i++)box(0x727e95,x-.028,y+.125-i*.012,z-.088,.18+Math.cos(i)*.05,.004,.004)
 }
 function lamp(x,z,y=.76){
 bar(0x95703d,x,y+.02,z,.155,.035,.155);bar(0x987344,x,y+.195,z,.019,.369,.019)
 piece(shade,0xffe6a2,x,y+.42,z,.25,.195,.25,0,0,0,true)
 }
 function plant(x,z){
 bar(0x88867c,x,.26,z,.48,.51,.48)
 for(let i=0;i<11;i++)ball(i%2?0x416440:0x637c42,x+.18*Math.cos(i*2),.77+i*.035,z+.18*Math.sin(i*2),.18,.76,.12,.52*Math.sin(i*2),0,-.55*Math.cos(i*2))
 }
 // Full-height window wall, with a second layer for the view beyond.
 function windows(){
 for(let j=-D;j<D;j+=1.48){
 box(graphite,-W+.07,h/2,j,.13,h,.068)
 box(chrome,-W+.09,1.03,j+.74,.075,.036,1.48)
 }
 for(let j=0;j<13;j++){
 let z=j*3.4-20,top=7+5*Math.sin(3.8*j)
 box(0x8998a2,-W-16,top/2-2,z,4,top,3.22)
 for(let i=0;i<top-1;i++)box(0xbac8cd,-W-13.94,i-2,z,.14,.25,3.2)
 ball(0x647b40,-W-6,.1,z,4,2.7,4)
 }
 }
 const ceiling=id===4||id===7?0x303033:id===3?0x907268:0xd3d4d1
 scene.background=new T.Color(0xc9e0ef)
 scene.add(new T.HemisphereLight(0xfffaf6,0xddd9db,id===3?.74:1.65))
 let fill=new T.DirectionalLight(0xfffbf5,id===3?.36:.96)
 fill.position.set(-4,7,3);scene.add(fill)
 const level=z=>tier?Math.min(8,Math.max(0,Math.floor((z+4.36)/1.22)+1))*.225:0
 const entry=({3:-6,4:6,6:-2.7})[id]??0,base=level(D)
 for(let s of [-1,1]){
 box(id===3?0x805647:0xdddcd6,0,h/2,s*D,w,h,.12)
 box(walnut,entry+s*.445,base+1.12,D-.103,.875,2.24,.087)
 box(graphite,entry+s*.41,base+1.5,D-.157,.47,.8,.03)
 bar(chrome,entry+s*.095,base+1,D-.2,.038,.48,.038)
 }
 box(green,entry,base+2.43,D-.1,1.18,.25,.1)
 drawing(entry,base+2.43,D-.16,1.14,.22,ctx=>{
 ctx.translate(1152,0);ctx.scale(-1,1);ctx.fillStyle='#11574c';ctx.fillRect(0,0,1152,648)
 ctx.fillStyle='white';ctx.font='bold 380px system-ui';ctx.textAlign='center';ctx.fillText('出口   EXIT',576,458,985)
 })
 scene.children.at(-1).material.side=T.DoubleSide
 box(id===3?walnut:0xdddeda,W,h/2,0,.14,h,d)
 if(id===3)box(0xb19981,-W,h/2,0,.16,h,d)
 else windows()
 box(ceiling,0,h+.04,0,w,.11,d)
 box([0xc5c6c6,0xa6a59f,0x818589,0x84543c,0x8f8780,0xb8ad9f,0x978e83,0x7a7572][id],0,-.06,0,w,.12,d)
 for(let i=-W;i<W;i+=id===3?.21:.65)box(id===3?0x654533:0x99948e,i,.002,0,.006,.004,d)
 for(let i=-D;i<D;i+=1.2)box(0x827d75,0,.002,i,w,.004,.005)
 if(id!==3&&id!==4){
 for(let x=-W+1.2;x<W;x+=2.3){
 box(black,x,h-.146,0,.113,.085,d-.45)
 for(let z=-D+1.4;z<D;z+=2.45)bulb(0xfff9ee,x,h-.192,z,.084,.015,2.18)
 }
 for(let z=-D+1.4;z<D;z+=3.25)box(ceiling,0,h-.057,z,w,.108,.21)
 }
 let spawn=[0,D-1.2],yaw=0,pitch=.04,display

 if(lecture){
 const y=tier?2.13:1.57
 for(let k of [-1,1]){
 box(0x9fa4a3,k*3.81,y,-D+.089,2.94,1.48,.06)
 box(white,k*3.81,y,-D+.13,2.88,1.42,.042)
 }
 display=screen(0,y,-D+.19,tier?5:3.43,tier?2.8:1.91)
 pad(black,0,y+(tier?1.56:1.08),-D+.18,.22,.12,.17)
 desk(-3.27,-D+1.26,1.8,.71,.22,white)
 box(0xa3a39f,-3.27,.49,-D+1.46,1.63,.95,.15);laptop(-3.25,-D+1.17,1)
 for(let i=-2;i<=2;i++){
 bar(white,i*1.4,h-.24,0,.066,d,.066,pi/2)
 for(let j=-D+1.25;j<D;j+=3.4)box(0xe0e1dc,i*1.4,h-.236,j,.084,.09,.078)
 }
 let teacher=person(0x7893a4,0x292327,null,2);teacher.position.set(-1.88,0,-D+1.43);teacher.rotation.y=pi;scene.add(teacher)
 let count=tier?8:5
 for(let j=0;j<count;j++){
 let z=(tier?-4:-2.7)+j*1.22,y=level(z)
 if(tier){
 box(j%2?0x7d838b:0x8b9196,0,y/2,z+.25,w,y,1.22)
 for(let edge of [-.73,.73]){
 box(0xd4b586,edge,y+.006,z+.25,.052,.01,1.22)
 bulb(0xffdf96,edge,y-.06,z+.861,.124,.028,.01)
 }
 box(0xb8b4a4,0,y+.003,z+.811,1.4,.009,.048)
 box(0xc1b294,0,y-.018,z-.355,w,.033,.041)
 }
 for(let s of [-1,1]){
 let x=s*(tier?3.46:2.6),a=tier?5.24:3.56,n=tier?6:4
 desk(x,z,a,.525,y)
 if(tier)box(0xb98e69,x,y+.53,z+.232,a,.36,.034)
 for(let i=0;i<n;i++){
 let u=x+((i+.5)/n-.5)*a
 chair(u,z+.52,y,[0x366673,0xe1e0db,0x427566][(i+j)%3])
 if((j*3+i+(s>0?1:2))%5===0&&j<count-1){
 let p=person([0x52605a,0x2e393f,0xdec6aa,0x374e64][j%4],0x302524,null,j%4,true)
 p.position.set(u,y-.37,z+.563);scene.add(p)
 laptop(u,z+.05,y+.77)
 }
 }
 }
 }
 pitch=tier?.16:.02
 if(tier)box(0x828588,0,.9,6.46,15,1.8,3.08)
 }
 if(id===0){
 box(0x454b52,0,2,-D+.1,9.7,4,.1)
 bar(black,0,1.8,-D+.235,3.2,.21,3.2,pi/2)
 ring(0,1.8,-D+.381,1.51,white,.1)
 for(let i=0;i<11;i++)ring(0,1.8,-D+.38,1.36-i*.079,i%2?0x38ccaa:0x848ef1,.009)
 for(let s of [-1,1])for(let i=0;i<4;i++){
 let x=3.32*s,z=-4+i*3
 wall(green,x,.46,z,1.74,.91,.68)
 for(let j of [-1,1])box(black,x+.78*j,1.29,z,.048,2.59,.054)
 screen(x,1.83,z,1.52,.87)
 }
 for(let i=0;i<70;i++)box(white,W-.106,3,-D+i*.25,.15,6,.098)
 }
 if(id===3){
 // Lobby on the left. The archway to the dining room is on the right.
 spawn=[-6,5.8];yaw=-.48
 for(let s of [-1,1])wall(walnut,-2.2,1.5,s*5,.21,3,6)
 for(let i=-2;i<=2;i++){
 let x=-6.3+i*1.28
 box(0x332625,x,1.63,-7.88,1,1.29,.075)
 box(0xf6e7ce,x,1.63,-7.827,.94,1.23,.04)
 photo(gallery,x,1.63,-7.79,.935,1.208,.29+(i+2)*.09,.504,.058,.121)
 }
 desk(-6.3,-7.25,7,.7,0,walnut)
 for(let x of [-9,-6.3,-3.6]){lamp(x,-7.21);light(x,2.5,-7,0xffce8a,4)}
 box(0x522e23,4,1.5,-7.86,12.2,3,.2)
 photo(crest,4.1,1.83,-7.74,1.37,1.49,.068,.39,.78,.54)
 desk(4.1,-6.76,5.4,.81,0,green)
 for(let i=-3;i<=3;i++)chair(4.1+i*.73,-7.36,0,walnut,-1)
 for(let k of [-1,1])lamp(4.1+1.65*k,-6.76)
 light(4.1,2.41,-7.02,0xffb763,4)
 for(let z of [-5,-1,3,6])for(let x of [-8,-5]){bulb(0xffe4ae,x,2.96,z,.14,.026,.12)}
 for(let i=0;i<5;i++)box(0x6e4934,-9+i*1.38,.407,-7.24,.29,.81,.55)
 for(let k of [-1,1]){
 plant(-6+k*3.35,-5.8)
 for(let z of [-4.4,4.4])light(4.1+k*5.49,1.4,z,0x7251ff,8,5)
 }
 for(let z of [-6.6,-2.2,2.2,6.6]){
 for(let i=0;i<40;i++){
 let a=(i+.5)*pi/40,x=4.1+5.93*Math.cos(a),y=1.62+1.28*Math.sin(a)
 let slope=-Math.atan2(1.28*Math.cos(a),5.93*Math.sin(a))
 box(walnut,x,y,z,.08+Math.hypot(5.93*Math.sin(a),1.28*Math.cos(a))*pi/40,.15,.42,0,0,slope)
 }
 for(let s of [-1,1]){
 box(walnut,4.1+s*5.9,.81,z,.24,1.68,.45)
 bulb(0xffe2ac,4.1+s*5.73,1.72,z,.2,.18,.22)
 }
 }
 for(let z of [-4,0,4]){
 bar(0xbe9859,4.1,2.7,z,.028,.49,.028)
 for(let i=0;i<12;i++)ball(0xffe3b6,4.1+.35*Math.cos(i*pi/6),2.44,z+.35*Math.sin(i*pi/6),.08,.23,.08)
 light(4.1,2.45,z,0xffc789,9)
 }
 for(let s of [-1,1]){
 let x=4.1+s*2.71
 desk(x,0,1.48,11,0,0x173f39)
 box(0x1a3b39,x,.44,0,1.41,.58,10.98)
 for(let j=-5;j<=5;j++){
 for(let k of [-1,1]){
 bar(white,x+.47*k,.778,j,.292,.019,.292)
 bar(0xc3b798,x+.47*k,.792,j,.234,.009,.234)
 bar(0xcfdbd8,x+.25*k,.849,j-.18,.07,.16,.07)
 pad(walnut,x+k*1.05,.44,j,.47,.1,.46);pad(walnut,x+k*1.27,.66,j,.058,.56,.46)
 for(let l of [-1,1])box(walnut,x+k*1.06,.2,j+l*.18,.35,.42,.04)
 }
 if(j%2===0){
 lamp(x,j+.16);lamp(x,j-.16)
 for(let f=0;f<14;f++)ball([0xffce9e,0xdf8e84,0xffefcc][f%3],x+.112*Math.cos(f*2),.92+.07*Math.sin(f),j+.09*Math.sin(f*2),.098,.11,.098)
 }
 }
 light(x,2.18,-3,0xa05dff,12);light(x,2.18,3,0x8241ff,11)
 }
 }
 if(id===4){
 spawn=[6,6.18];pitch=.23
 // Glass partition with an opening at the middle
 for(let z=-8;z<=8;z+=1.25)if(Math.abs(z)>1.25)box(black,1,1.5,z,.067,3,.067)
 for(let s of [-1,1]){
 const m=new T.Mesh(cube,new T.MeshPhongMaterial({color:0x6592aa,transparent:true,opacity:.14,depthWrite:false}))
 m.position.set(1,1.48,4.69*s);m.scale.set(.04,2.93,6.58);scene.add(m)
 solid(1,4.69*s,.05,6.58)
 }
 for(let x of [-8.8,-3.2,4.1,9.2])for(let z of [-5,0,5]){
 pad(0x632f28,x,2.9,z,4.76,.118,3.73)
 for(let i=-1;i<=1;i++)bulb(0xffe9c9,x+2.07*i,2.82,z,.04,.028,3.26)
 for(let s of [-1,1])bulb(0xffe9c9,x,2.82,z+1.62*s,4.18,.025,.039)
 }
 const x=6.1,z=1.6
 wall(0x623827,x,.69,z,2.02,.19,3.79)
 box(0x117437,x,.79,z,1.81,.029,3.57)
 for(let s of [-1,1]){
 box(0x633d30,x+s*.95,.81,z,.105,.11,3.8)
 box(0x633d30,x,.81,z+s*1.84,1.94,.11,.11)
 for(let k of [-1,1]){bar(walnut,x+s*.81,.31,z+k*1.59,.19,.62,.19);bar(black,x+s*.88,.826,z+k*1.76,.119,.047,.119)}
 bar(black,x+s*.88,.824,z,.112,.05,.112)
 }
 for(let i=0;i<4;i++){
 desk(3.4+i*1.98,-5.5,1.12,.92,0,white)
 chair(3.4+i*1.98,-4.75,0,i%2?0xd3aa32:0xc2bbb2)
 }
 for(let i=0;i<3;i++)for(let k=0;k<11;k++){
 box(0xa7815a,2.6+k*.76,.25+i*.43,-7.54,.04,.45,.55)
 box(oak,2.97+k*.76,.47+i*.43,-7.54,.76,.048,.55)
 }
 // Free weights, racks, benches and cable machines.
 for(let x of [-9.5,-5.8]){
 solid(x,-6.86,3,.85)
 for(let i=0;i<3;i++){
 box(black,x,.35+i*.39,-6.86,3,.096,.45)
 for(let j=-3;j<=3;j++){
 const a=x+j*.408,b=.52+i*.39
 bar(chrome,a,b,-6.86,.044,.43,.044,pi/2)
 for(let s of [-1,1]){
 bar(black,a,b,-6.86+.158*s,.24,.12,.24,pi/2)
 bar(0x3d7b85,a,b,-6.86+.224*s,.088,.012,.088,pi/2)
 }
 }
 }
 for(let s of [-1,1])box(black,x+s*1.31,.65,-6.86,.075,1.3,.44)
 wall(black,x,.206,-4.56,.126,.36,1.55)
 pad(black,x,.49,-4.12,.42,.12,.57)
 pad(black,x,.71,-4.94,.42,.12,1.03,.57)
 for(let s of [-1,1])box(black,x,.07,-4.56+s*.68,.68,.097,.083)
 }
 for(let x of [-9.8,-6.8,-3.8]){
 wall(graphite,x,.14,5.77,1,.18,2.16)
 box(black,x,.252,5.77,.84,.062,1.95)
 for(let s of [-1,1])box(black,x+s*.46,.74,5.03,.072,1.14,.093,-.13)
 pad(graphite,x,1.34,4.98,.84,.42,.17,-.25)
 bulb(0x3b97ac,x,1.34,5.076,.44,.18,.02)
 }
 for(let z of [-5.62,-2.64,2.16,5.21]){
 let x=-1.29
 wall(black,x,.101,z,1.58,.16,1.75)
 pad(graphite,x-.49,1.09,z-.65,.48,2.14,.39)
 for(let i=0;i<9;i++)box(black,x-.49,.25+i*.076,z-.42,.43,.06,.16)
 pad(black,x+.25,.53,z+.43,.51,.15,.54);pad(black,x+.25,1.05,z+.11,.44,.95,.15,-.13)
 for(let s of [-1,1]){
 bar(chrome,x+.24+s*.49,1.12,z-.61,.061,2.2,.061)
 }
 box(black,x,2.21,z-.61,1.73,.088,.43)
 }
 // Smith rack
 for(let s of [-1,1]){
 box(black,-9.25+s*.88,1.09,.3,.108,2.18,.141)
 bar(chrome,-9.25+s*.75,1.1,.4,.046,2.2,.046)
 box(black,-9.25+s*.88,.08,.4,.14,.15,1.82)
 }
 box(black,-9.25,2.18,.3,1.9,.11,.14)
 solid(-9.25,.4,2.58,1.82)
 for(let j=0;j<6;j++){
 let z=-5.5+j*2
 box(0x644435,11.88,1.5,z,.11,3,.085)
 }
 box(0xbcb4a4,-4.2,.011,.4,2.1,.015,15.5)
 }
 if(id===5){
 for(let x of [-5,5])for(let z of [-4,0,4]){
 desk(x,z,4.32,1.21)
 for(let k of [-1,0,1])for(let s of [-1,1])chair(x+k*1.27,z+s*.9,0,s<0?0x42786e:0xc38d57,s)
 lamp(x,z);laptop(x+1,z+.3)
 }
 for(let x of [-2,2])plant(x,-5.6)
 for(let x of [-5,5]){
 for(let i=-4;i<=4;i++){
 box(oak,x+i*.64,1.2,-6.67,.052,2.4,.52)
 for(let j=0;j<5;j++){
 box(oak,x+i*.64+.31,j*.46+.12,-6.67,.65,.045,.56)
 if(i%3!==0&&i!==4)for(let k=0;k<6;k++)box([green,0xbd7857,0x56647d,0xdbbf88][(i+8+j+k)%4],x+i*.64+.11+k*.074,j*.46+.29,-6.58,.058,.275+.041*Math.cos(k),.24)
 }
 }
 }
 for(let x of [-1.57,1.57]){
 pad(0x487466,x,.38,-3.42,1.23,.43,1.08);pad(0x477769,x,.79,-3.89,1.29,.67,.26)
 }
 bar(oak,0,.49,-2.9,1.13,.062,1.13);bar(graphite,0,.24,-2.9,.23,.48,.23)
 solid(0,-3,1.04,1.04)
 }
 if(id===6){
 desk(0,0,2.39,5.16,0,walnut)
 for(let s of [-1,1])for(let i=-2;i<=2;i++){
 pad(black,s*1.55,.47,i,.51,.088,.53);pad(black,s*1.78,.79,i,.08,.73,.53);bar(chrome,s*1.55,.235,i,.084,.47,.084)
 pad(0xebe5d8,s*.92,.78,i,.28,.018,.22)
 }
 screen(0,1.66,-4.84,3.75,1.99);plant(-4,-4);plant(4,-4);spawn=[-2.7,4];yaw=-.33
 }
 if(id===7){
 for(let s of [-1,1])for(let i=0;i<5;i++){
 if(s<0&&i<3)continue
 let x=(2.53+i*1.18)*s,z=3.85*s
 wall(0x56645c,x,1.32,z+2.04*s,1.2,2.64,.12)
 wall(0x8a9082,x+.59*s,1.32,z,.084,2.64,4.1)
 desk(x,z+1.56*s,1.08,.72)
 chair(x,z+.99*s,0,black,-s);lamp(x+.38,z+1.56*s)
 }
 wall(0x63716d,-2.6,1.4,-5.88,3.8,2.8,.15)
 wall(oak,-4.44,1.34,-4.45,.11,2.68,2.85)
 desk(-2.6,-5.29,3.54,.94);lamp(-3.68,-5.5);laptop(-2.37,-5.16)
 pad(white,-2.98,.89,-5.06,.093,.23,.093);bar(0x8b6748,-2.98,1.01,-5.06,.104,.021,.104)
 box(white,-3.2,1.07,-5.79,.45,.12,.04)
 chair(-2.32,-4.51,0,0x334d48)
 spawn=[-3.33,-3.69];pitch=.34;yaw=-.45
 light(-3.65,1.39,-5.5,0xffd492,1.25,2.9)
 wall(0x667065,-.73,1.39,-4.65,.13,2.78,2.62)
 box(0xb58256,-4.43,1.2,-2.45,.064,2.4,1.14)
 bar(black,-4.34,1.07,-2.02,.034,.17,.034,pi/2)
 for(let i=0;i<4;i++)box(0xa6a6a0,-3.17+i*.155,1.089,-5.76,.09,.08,.03)
 }
 if(id!==3){
 light(-W+1,h-.5,0,0xe8f3ff,13,12)
 light(1,h-.43,-D+2,0xfff5dc,8,9)
 light(2,h-.49,D-2,0xfffaf3,7,9)
 }
 const architectural=new T.MeshLambertMaterial()
 architectural.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 sitePoint;\n'+s.vertexShader.replace('#include <project_vertex>', 'sitePoint=(instanceMatrix * vec4(position,1.)).xyz;\n#include <project_vertex>')
 s.fragmentShader='varying vec3 sitePoint;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 p=sitePoint;
 float wallGap=min(${W.toFixed(2)}-abs(p.x),${D.toFixed(2)}-abs(p.z));
 float edgeFade=1.-.32*exp(-max(.0,wallGap)*3.)*exp(-max(0.,p.y)*1.9);
 float fleck=fract(sin(dot(p,vec3(13.4,95.1,17.36)))*12833.3);
 float detail=sin(p.x*110.+sin(p.z*2.)*.6+sin(p.y*18.))*sin(p.x*52.+p.z);
 outgoingLight*=edgeFade*(.976+fleck*.043+detail*.038);
 #include <opaque_fragment>`)
 }
 for(let [key,{geo,items,glow}] of batches){
 let mesh=new T.InstancedMesh(geo,glow?new T.MeshBasicMaterial():architectural,items.length)
 items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
 mesh.castShadow=mesh.receiveShadow=!glow
 scene.add(mesh)
 }
 const keyLight=lights[0]
 keyLight.castShadow=true;keyLight.shadow.mapSize.set(512,512);keyLight.shadow.bias=-.001
 const result={scene,entry,fill,gym:id===4?equipment(scene):null,title,w,d,spawn,yaw,pitch,level,display,colliders,blocked(x,z){
 return Math.abs(x)>W-.33||Math.abs(z)>D-.33||colliders.some(([a,b,c,e])=>x>a-.22&&x<c+.22&&z>b-.22&&z<e+.22)
 }}
 cache.set(id,result);return result
}

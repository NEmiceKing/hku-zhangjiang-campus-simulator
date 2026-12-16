import {climate} from './weather.js'
import {cycles} from './cycle.js'
import {building,groundLayout} from './building.js'
import {person} from './people.js'
import {room,spaces} from './rooms.js'
import {buildSite,X,Z,doors} from './site.js'
import {surfaces} from './surfaces.js'
import * as T from 'three'
import photo from './stop.jpg'
const $=id=>document.getElementById(id), pi=Math.PI, sin=Math.sin, cos=Math.cos, clamp=T.MathUtils.clamp
const scene=new T.Scene(), cam=new T.PerspectiveCamera(68,1,.09,1600), renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
resize();addEventListener('resize',resize)
scene.background=new T.Color(0x90d7fb);scene.fog=new T.FogExp2(0xd0d9e0,.0038)
const sun=new T.DirectionalLight(0xffedcc,2.05),sky=new T.HemisphereLight(0xfffaff,0xffe5c4,1.66)
scene.add(sun,sky,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-37,right:37,bottom:-37,top:37,near:.1,far:150});sun.shadow.normalBias=.021;sun.shadow.bias=-.0002
let seed=77
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const cube=new T.BoxGeometry(), orb=new T.DodecahedronGeometry(.56,0), round=new T.SphereGeometry(.5,20,14),rod=new T.CylinderGeometry(.5,.5,1,12)
const batches=new Map(),materials=new Map(),walls=[],roads=[],lights=[]
let parent=null,home=false
function group(p=scene){let g=new T.Group();p.add(g);return g}
function shape(geo,x,y,z,w,h,d,color,rz=0,ry=0,rx=0){
 let m
 if(parent){
 if(!materials.has(color))materials.set(color,new T.MeshLambertMaterial({color}))
 m=new T.Mesh(geo,materials.get(color));parent.add(m);m.castShadow=m.receiveShadow=true
 }else m=new T.Object3D()
 if(home){[x,z]=[z,-x]}
 m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz)
 if(home)m.rotateOnWorldAxis(new T.Vector3(0,1,0),pi/2)
 if(!parent){let key=geo.id+'_'+Math.floor(x/70)+'_'+Math.floor(z/70)
 if(!batches.has(key))batches.set(key,[])
 m.updateMatrix();batches.get(key).push({geo,mat:m.matrix,color})}
 return m
}
const box=(...a)=>shape(cube,...a),ball=(...a)=>shape(round,...a),leaf=(...a)=>shape(orb,...a),pole=(...a)=>shape(rod,...a)
const white=0xfff7de,green=0x096254,steel=0x304452,glass=0x40657b,gold=0xffb638,wood=0xb76b39
function sign(msg,x,y,z,w,h,bg=green,fg='#fff9e5',angle=0,p=scene){
 if(home){[x,z]=[z,-x];angle+=pi/2}
 let c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w)
 let a=c.getContext('2d');if(bg){a.fillStyle=typeof bg=='string'?bg:'#'+bg.toString(16).padStart(6,'0');a.fillRect(0,0,c.width,c.height)}
 a.textAlign='center';a.textBaseline='middle';a.font='900 '+c.height*(bg?.62:.95)+'px system-ui';a.fillStyle=fg;a.fillText(msg,512,c.height*.5,980)
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide}));p.add(m);m.position.set(x,y,z);m.rotation.y=angle;return m
}
function block(x,z,w,d){if(home)[x,z,w,d]=[z,-x,d,w];walls.push([x-w/2,z-d/2,x+w/2,z+d/2])}
const surf=surfaces(rnd),weather=climate(scene,surf),tar=new T.BoxGeometry()
scene.add(surf.dome)
function tree(x,z,s=1,street=false){
 const color=[0x60763c,0x466332,0x546f49,0x708049,0x47623d][Math.floor(rnd()*5)]
 pole(x,2.1*s,z,.19*s,4.2*s,.19*s,0x564c40)
 for(let i=0;i<(street?5:9);i++){
 const a=i*2.399,b=1.18*(.45+rnd()*.58)*s,u=x+b*Math.cos(a),v=z+b*Math.sin(a),y=(3.8+i*.19+rnd()*.45)*s
 pole((x+u)/2,(y+2.15*s)/2,(z+v)/2,.081*s,y-1.9*s,.08*s,0x574f3e,-.4*Math.cos(a),0,.4*Math.sin(a))
 for(let j=0;j<(street?3:5);j++)shape(surf.sprig,u,y,v,2.6*s,2.45*s,1,color,rnd()*1.4,j*1.44+a,rnd()*1.6-.8)
 }
}
function bench(x,z){for(let dx of [-.94,.94])box(x+dx,.3,z,.13,.6,.6,steel)
 for(let i=0;i<4;i++)box(x,.59,z+i*.18,2.55,.1,.15,wood)
 for(let i=0;i<2;i++)box(x,.84+i*.21,z,2.55,.17,.1,wood)}
function tower(x,z,w,d,n){
 if(roads.some(([a,b,l,v])=>Math.abs(a-x)<(v?11:l/2)+w/2&&Math.abs(b-z)<(v?l/2:11)+d/2))return
 let kind=Math.floor(rnd()*4)
 w*=.59+rnd()*.39;d*=.51+rnd()*.44
 n=Math.max(3,Math.round(n*(.56+rnd()*.9)))
 let h=n*3.75+4,c=[0x939897,0xada8a1,0xc2c2be,0x596068][kind]
 block(x,z,w,d)
 box(x,h/2,z,w,h,d,c)
 box(x,h+.18,z,w+.24,.36,d+.24,0x8c8b88)
 for(let i=-1;i<=1;i++){
 box(x+i*w*.22,h+.8,z-2,w*.16,1.64,d*.23,metallic(i))
 box(x+i*w*.22,h+1.62,z-2,w*.13,.14,d*.17,steel)
 }
 function metallic(i){return i===0?0xbeb9aa:0xb0b3b2}
 for(let i=0;i<n;i++){
 let y=5.8+i*3.75
 box(x,y,z,w+.09,kind===0?3.66:2.58,d+.09,[0x485867,0x5f6b70,0x555e68,0x344454][kind])
 box(x,y-1.48,z,w+.49,.19,d+.49,c)
 }
 for(let a=-w/2+.5;a<=w/2;a+=kind+1.6)box(x+a,h/2+2,z,kind===2?.81:.13,h-4,d+.54,c)
 for(let a=-d/2+.5;a<=d/2;a+=kind+1.6)box(x,h/2+2,z+a,w+.54,h-4,.19,c)
 box(x,2,z,w+.14,4,d+.14,steel)
 box(x,3.9,z+d/2,10,.38,6,c)
 for(let a=-w/2+.65;a<=w/2;a+=4)box(x+a,2,z,.38,4,d+.76,c)
}
function road(x,z,len,vertical=false){
 roads.push([x,z,len,vertical])
 function strip(a,y,b,w,h,d,c){vertical?box(x+b,y,z+a,d,h,w,c):box(x+a,y,z+b,w,h,d,c)}
 shape(tar,x,0,z,vertical?10:len,.08,vertical?len:10,0x43484d)
 for(let i of [-1,1]){
 strip(0,.045,i*.12,len,.012,.09,0xffca55)
 strip(0,.046,i*4.56,len,.015,.13,white)
 strip(0,.05,i*6.55,len,.19,3.1,0xb3b2ad)
 for(let j=-len/2+6;j<len/2;j+=6)strip(j,.049,i*2.4,3,.02,.1,white)
 }
}
const site=buildSite({T,cube,box,block,shape,rod,pole,tree,road,roads,rnd,bench,tower,lights,scene,sign})
const tex=new T.TextureLoader().load(photo);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;tex.offset.set(.18,.035);tex.repeat.set(.70,.75)
for(let [x,z,s] of [[0,6,1],[X,Z-6,-1]]){
 home=s==1
 let a=x+2.75*s
 pole(a,1.55,z,.1,3,.1,steel);box(a,2.03,z,1.11,1.52,.12,white)
 let board=new T.Mesh(new T.PlaneGeometry(1.08,1.5),new T.MeshBasicMaterial({map:tex}));scene.add(board);board.position.set(a,2.03,z+.07*s);if(home)board.position.set(z+.07,2.03,-a);board.rotation.y=s==1?pi/2:pi
 bench(x-4,z);box(x-4,3,z,5.8,.18,2,green);box(x-4,3.14,z,5.85,.12,2.05,white)
 for(let j of [-6.6,-1.4])pole(x+j,1.5,z,.1,3,.1,steel)
}
// Lion lantern
function lion(x,z){
 const honey=0xffaa1d,amber=0xf57b17
 pole(x,.34,z,5,.67,5,0xd7c1a5)
 ball(x,2.1,z,3,3.7,2.5,0x42765a)
 box(x,2.25,z+1.17,.87,1.71,.16,0xf0dcc0)
 box(x,2.25,z+1.26,.03,1.7,.02,0xab7951)

 ball(x+.81,2.51,z+1.1,.28,.38,.08,gold)
 for(let s of [-1,1]){
 ball(x+s,1.25,z+.9,1.35,1.45,1.5,honey)
 ball(x+s*1.41,2.49,z+.36,.92,1.65,1,0x49785a,s*.32)
 ball(x+s*1.58,1.98,z+.65,.9,.87,.87,honey)
 for(let i=-1;i<=1;i++)ball(x+s*1.04+i*.34,1.35,z+1.47,.43,.52,.43,0xffb937)
 ball(x+s*1.22,5.58,z+.34,1.02,1.14,.65,amber)
 ball(x+s*1.22,5.38,z,.9,1,.85,honey)}
 for(let i=0;i<18;i++){let t=i*pi/9;leaf(x+1.71*sin(t),4.48+1.59*cos(t),z,.93,1.85,1.37,i%2?honey:amber,-t)}
 ball(x,4.48,z+.21,3.46,3.35,2.93,honey)
 for(let s of [-1,1]){
 ball(x+s*.56,4.68,z+1.6,.22,.46,.18,0x371f14)
 ball(x+s*.56+.025,4.76,z+1.684,.061,.083,.041,white)
 for(let j=0;j<3;j++)ball(x+s*(.44+j*.13),4.1-.04*(j%2),z+1.98,.038,.04,.025,0x915027)
 ball(x+s*.39,4.08,z+1.6,1.13,.92,.76,0xffdd84)}
 ball(x,4.29,z+2,.51,.4,.3,0x6e3217)
 block(x,z,4.3,4)
}
lion(X,Z-30)
const panes=lights.filter(m=>m.isMesh&&m.material===lights[0].material)
lights.splice(0,lights.length,...lights.filter(m=>!m.isMesh||m.material!==panes[0].material))
const lit=new T.InstancedMesh(cube,panes[0].material,panes.length)
panes.forEach((m,i)=>{m.updateMatrix();lit.setMatrixAt(i,m.matrix);scene.remove(m)})
scene.add(lit);lights.push(lit)
for(let i=0;i<2;i++){let light=new T.PointLight(0xffc578,60,13);light.position.set(X,2.5+i*2,Z-25.8);scene.add(light);lights.push(light)}
for(const arr of batches.values()){
 let mesh=new T.InstancedMesh(arr[0].geo,arr[0].geo===tar?surf.asphalt:arr[0].geo===surf.sprig?surf.foliage:arr[0].geo===site.grassGeo?surf.grass:arr[0].geo===site.pavingGeo?surf.pavement:arr[0].geo===site.glassGeo?surf.glass:new T.MeshLambertMaterial(),arr.length)
 arr.forEach(({mat,color},i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,new T.Color(color))})
 mesh.receiveShadow=mesh.castShadow=true;scene.add(mesh)
}
batches.clear()
const player=person(0xe0ddd1,0x382a27,0x9d4c2f)
scene.add(player)
const npcs=[]
for(let [x,z] of [[5.4,2],[6.9,3.2],[6,-3],[23,-4],[40,4],[X-3,Z-7],[X+9,Z-28],[X-10,Z-40],[X+42,Z-83.5],[X+42,Z-143]]){
 let g=person([0x567483,0xb58148,0xeae7de,0x377266][npcs.length%4],rnd()<.5?0x473430:0x242630,steel,npcs.length%4)
 g.position.set(x,.15,z);g.rotation.y=x<60?pi/2:rnd()*pi;npcs.push(g);scene.add(g)
}
function bus(mini){
 let g=group();parent=g
 let l=mini?7:10
 box(0,1.62,0,l,2.38,2.57,white);box(0,2.02,0,l+.04,1.2,2.6,0x153646)
 box(0,2.88,0,l-.18,.18,2.48,white);box(.3,3.04,0,3.4,.21,1.82,0xc9d3d0)
 box(0,.73,0,l+.06,.57,2.61,green)
 for(let s of [-1,1]){
 for(let i=0;i<l-1;i++)box(i-l/2+1,2,s*1.31,.92,1.02,.025,i%3?0x315266:0x42667b)
 for(let i of [-1,1]){
 shape(rod,i*l*.32,.59,s*1.26,1.06,.3,1.06,0x182530,0,0,pi/2)
 shape(rod,i*l*.32,.59,s*1.43,.56,.025,.56,0xbbc8c6,0,0,pi/2)
 box(i*(l/2+.05),.92,s*.92,.08,.24,.49,i==1?white:0xf35b32)}
 box(0,1.11,s*1.317,l,.058,.02,gold)
 sign(mini?'COASTER':'SHUTTLE',0,1.26,s*1.337,2.6,.34,null,'#064839',s<0?pi:0,g)
 box(l*.41,1.56,s*1.33,.91,2.12,.05,steel)}
 sign('校车',l/2+.04,2.36,0,1.65,.38,steel,'#ffdf66',pi/2,g)
 parent=null;g.scale.setScalar(mini?.91:1);return g
}
const fixed=[[435,465,495,525,555,585,795,825],[735,765,1005,1035,1065,1095,1125,1155]]
const paths=[
 [[3,0],[3,-267],[530,-267],[530,-860],[741,-860],[741,-717],[X,-717]],
 [[X,Z-3],[524,Z-3],[524,-273],[-3,-273],[-3,0]]
]
function route(points){
 let list=points.map(([x,z])=>new T.Vector3(x,.16,z)),p=new T.CurvePath(),last=list[0]
 for(let i=1;i<list.length-1;i++){
 let a=list[i],b=a.clone().lerp(list[i-1],6/a.distanceTo(list[i-1])),c=a.clone().lerp(list[i+1],6/a.distanceTo(list[i+1]))
 p.add(new T.LineCurve3(last,b));p.add(new T.QuadraticBezierCurve3(b,a,c));last=c
 }
 p.add(new T.LineCurve3(last,list.at(-1)));return p
}
const nearDoor=d=>[d.x,d.z+d.out*2.6]
const routes=paths.map(route),minutes=[10,7],stops=[[6,0],[X,Z-6]]
const hall=nearDoor(doors.cds1),club=nearDoor(doors.club),cds2=nearDoor(doors.cds2)
const racks=[[6.7,-9.8],[X+12,Z-6.6]],cycles3d=cycles(scene,racks)
const lanes=[[5.83,-14.2],[5.83,-264.2],[532.8,-264.2],[532.8,Z+5.8],[X+12,Z+5.8],[X+12,Z-4.35]]
const tracks=[route(lanes),route([...lanes].reverse())]
function unlock(i){
 if(wallet<3)return show('余额不足','<p>解锁需要 3 元，可选择校车或步行。</p>')
 if(bike)return
 wallet-=3;rate=Math.min(rate,6)
 bike={i,path:tracks[i],len:tracks[i].getLength(),s:0,v:0,cruise:false}
 cycles3d.all[i][3].visible=false;cycles3d.ride.visible=true
 yaw=0;changed();pedal(0)
}
function park(){
 const {i}=bike
 cycles3d.all[i][3].visible=true;cycles3d.ride.visible=false
 let [x,z]=racks[1-i];pos.set(x+(i?1.6:0),.16,z+(i?0:-1.5))
 bike=null;yaw=i?-pi/2:0;arrived=!i;player.rotation.set(0,yaw,0);rate=1;changed()
}
function pedal(dt){
 const a=bike
 if(keys.has('s')||keys.has('arrowdown')){a.cruise=false;a.v=Math.max(0,a.v-7*dt)}
 else if(keys.has('w')||keys.has('arrowup')||a.cruise)a.v=Math.min(keys.has('shift')?10:6.4,a.v+dt*2.1)
 else a.v=Math.max(0,a.v-dt*.95)
 const travel=dt*a.v*Math.min(rate,6)
 a.s+=travel
 if(a.s>=a.len)return park()
 const u=a.s/a.len,v=a.path.getTangent(u),ahead=a.path.getTangent(Math.min(1,u+2/a.len))
 pos.copy(a.path.getPoint(u))
 pos.y=.151
 const {ride:g,crank}=cycles3d
 g.position.copy(pos);g.rotation.set(0,Math.atan2(-v.x,-v.z),clamp((v.x*ahead.z-v.z*ahead.x)*a.v*.12,-.28,.28),'YXZ')
 crank.rotation.x+=travel*1.4
 player.rotation.copy(g.rotation)
 for(let i=0;i<2;i++){
 const a=crank.rotation.x+i*pi
 player.userData.limbs[i*2].rotation.x=.69
 player.userData.limbs[i*2+1].rotation.x=.85+.36*cos(a)
 player.userData.knees[i].rotation.x=-1.51-.47*sin(a)
 }
 player.position.addScaledVector(v,-.15)
}

const courses=[
 ['COMP2119','数据结构与算法','2B',570,'栈采用后进先出。依次压入 A、B 后，第一次弹出什么？',['A','B'],1],
 ['COMP2120','计算机组成','301',840,'一个字节有 8 位。两个字节共有多少位？',['16','8'],0],
 ['COMP2501','数据科学导论','501',840,'离群值对均值的影响很大。描述典型房价更适合用什么？',['均值','中位数'],1],
 ['SDST2601','概率与统计 I','611',570,'独立事件同时发生的概率等于各自概率的乘积。公平硬币连续两次正面的概率是？',['1/4','1/2'],0],
 ['COMP2121','离散数学','202',840,'集合不记录重复元素。集合 {1, 1, 2} 的基数是多少？',['3','2'],1],
 ['COMP3314','机器学习导论','5A',840,'过拟合时模型记住了训练数据，却难以泛化。哪种情况更符合？',['训练好，测试差','训练和测试都好'],0],
 ['COMP3278','数据库管理系统导论','613',570,'主键唯一标识一行数据。同一张表中主键能重复吗？',['能','不能'],1],
 ['COMP3270','人工智能导论','611',840,'广度优先搜索逐层访问节点。适合用哪种先进先出的结构？',['队列','栈'],0]
].map(([code,name,room,start,q,options,answer])=>({code,name,room,start,end:start+180,q,options,answer}))
const days=['一','二','四','五'],panel=$('panel'),keys=new Set(),pos=player.position
let day=0,elective=1,t,rate=1,ride,lesson,records={},yaw,pitch=0,dist=5.6,action,walking=0,arrived=false
let inside=null,roomId=-1,towerHall=null,door=null,sport=null,bike=null,wallet=3000
const buildings={}
function reset(){
 if(inside)leaveRoom()
 if(bike)park()
 t=430;rate=1;ride=lesson=null;records={};yaw=pi/2;pitch=0;pos.set(27,.16,0);player.rotation.y=yaw;arrived=false
}
reset()
const fmt=n=>[Math.floor(n/60),Math.floor(n%60)].map(x=>String(x).padStart(2,'0')).join(':')
const today=()=> (day<4?day%2?[3,4]:[0,elective]:day%2?[6,7]:[5]).map(i=>courses[i])
const dayName=()=> 'Block '+(day<4?'A':'B')+' · 周'+days[day%4]
const distance=([x,z])=>Math.hypot(pos.x-x,pos.z-z)
const trips=[]
for(let dir=0;dir<2;dir++){
 for(let dep of fixed[dir])trips.push({dir,dep,open:dep-6})
 for(let [start,end] of [[480,570],[990,1110]])for(let open=start;open<end;open+=10)trips.push({dir,open,dep:open+10,mini:true})
}
const fleet=[[bus(false),bus(true),bus(true)],[bus(false),bus(true),bus(true)]]
function sample(trip){
 let u=clamp((t-trip.dep)/minutes[trip.dir],0,1),path=routes[trip.dir],v=path.getTangentAt(u),p=path.getPointAt(u)
 if(trip.mini){p.x-=v.x*11;p.z-=v.z*11}
 return {p,v,u}
}
function transit(){
 for(let row of fleet)for(let g of row)g.visible=false
 for(let tr of trips){
 if(t<tr.open||t>=tr.dep+minutes[tr.dir])continue
 if(ride?.mini&&ride.dir===tr.dir&&ride.open===tr.open)tr=ride
 let {p,v}=sample(tr),g=fleet[tr.dir][tr.mini?1+(tr.open/10)%2:0]
 g.visible=true;g.position.copy(p);g.rotation.y=Math.atan2(-v.z,v.x)
 }
 if(ride){
 let {p,u}=sample(ride);pos.copy(p)
 if(u>=1){
 if(!ride.dir){
  pos.set(X+19.5,.16,Z-78)
  yaw=Math.atan2(-(doors.cds1.x-pos.x),-(doors.cds1.z-pos.z));arrived=true
 }
 else{pos.set(8,.16,0);yaw=-pi/2;arrived=false}
 ride=null;rate=1;pitch=0
 }
 }
}
function close(){panel.close();keys.clear()}
function show(title,body,buttons=[]){
 keys.clear();panel.innerHTML='<button class="close">×</button><h2>'+title+'</h2>'+body
 panel.firstChild.onclick=close
 for(let [label,fn,primary] of buttons){
 let b=document.createElement('button');b.textContent=label;b.className=primary?'primary':'';b.onclick=()=>{close();fn()};panel.append(b)
 }
 if(!panel.open)panel.showModal()
}
function timetable(){
 let content='<small>CDS · Semester 1, 2026 @ Shanghai</small><h3>'+dayName()+'</h3>'
 for(let c of today())content+='<p><b>'+fmt(c.start)+' – '+fmt(c.end)+'　'+c.room+' 教室</b><br>'+c.code+'　'+c.name+'　'+(records[c.code]|| (t>=c.end?'缺席':''))+'</p>'
 for(let i of [0,1])content+='<h3>'+['集睿西门 → 张江基地','张江基地 → 集睿西门'][i]+'</h3><article>'+fixed[i].map(fmt).join('　')+'</article>'
 content+='<b>20 座中巴 · 双向满员发车</b><p>08:00–09:30　/　16:30–18:30<br>模拟每 30 秒到一人，乘客上车占一席。</p>'
 let buttons=[]
 if(!ride&&!lesson&&!inside&&!bike){
 if(day<4&&day%2==0&&t<840)buttons.push(['下午换为 '+courses[3-elective].code,()=>{elective=3-elective;timetable()}])
 buttons.push(['选择教学日',chooseDay],['快进 30 分钟',()=>t=Math.min(1319,t+30)])}
 show('今日课表与校车',content,buttons)
}
function chooseDay(){
 show('选择教学日','<p>按常规授课周循环，跳过无课日。选择后将从当天 07:10 重新开始。</p>',Array.from({length:8},(_,i)=>['Block '+(i<4?'A':'B')+' 周'+days[i%4],()=>{day=i;reset()},i==day]))
}
function summary(){
 show('今天的张江生活','<p>'+dayName()+'　出勤 '+Object.keys(records).length+' / '+today().length+'</p>'+today().map(c=>'<p>'+c.code+'　'+(records[c.code]||'未参加')+'</p>').join(''),[['下个教学日',()=>{day=(day+1)%8;reset()},true],['重新开始',()=>{wallet=3000;reset()}],['选择教学日',chooseDay]])
}
function station(dir){
 let list=trips.filter(a=>a.dir==dir&&a.dep>t).sort((a,b)=>a.dep-b.dep)
 let btn=[],body='<p>前往'+(dir?'集睿公寓西门':'张江基地')+' · 约 '+minutes[dir]+' 分钟</p>'
 for(let mini of [false,true]){
 let tr=list.find(a=>!!a.mini==mini)
 if(!tr)continue
 let open=t>=tr.open
 let count=Math.floor((t-tr.open)*2)
 let label=mini?'20 座中巴 '+(open?count+' / 20':fmt(tr.open)+' 开始候车'):fmt(tr.dep)+' 固定班车'
 btn.push([(open?'上车 · ':'等候并上车 · ')+label,()=>{
 t=Math.max(t,tr.open);ride={...tr};if(mini)ride.dep=Math.max(t,tr.dep-.5)
 rate=6;yaw=0
 },open])
 }
 if(!btn.length)body+='今日班次已结束，可骑共享单车。'
 if(!dir&&(t>=today().at(-1).end||Object.keys(records).length==today().length))btn.push(['结束今天',summary,true])
 show(dir?'校园站 · 返程':'集睿公寓 · 西门站',body,[...btn,['查看日程',timetable]])
}
function changed(){
 keys.clear();action=null;$('action').hidden=true;lastUI=-1;pitch=.04
}
function enter(id){
 towerHall=inside=buildings[id]??=building(id,sign)
 const b=inside
 b.f=0;b.flight=null;b.car=b.dest=b.open=0;b.called=false
 b.selected=1;b.arrivalYaw=undefined
 pos.set(0,0,id===1?17.0:4.18);yaw=0;b.tick(pos,0);changed()
 if(id===1)pitch=-.12
}
function leaveRoom(){
 const d=towerHall.id===1?doors.cds1:doors.club
 pos.set(d.x,.16,d.z+d.out*3.2);yaw=d.out>0?pi:0
 if(sport)endSport()
 inside=towerHall=door=lesson=null;roomId=-1;changed()
}
function openRoom(d){
 door=d;roomId=d.id;inside=room(roomId)
 let z=inside.d/2-.68
 pos.set(inside.entry,inside.level(z),z);yaw=0;changed();pitch=inside.pitch
}
function corridor(){
 if(door?.back){
  pos.set(door.back.x,0,door.back.z);yaw=door.back.yaw
  inside=towerHall;roomId=-1;door=null;changed();return
 }
 inside=towerHall;roomId=-1;pos.set(door.x,inside.f*3,.83);yaw=pi;door=null;changed()
}
function atExit(){return Math.abs(pos.x-inside.entry)<.92&&pos.z>inside.d/2-1.65}
function threshold(){
 const b=towerHall
 if(inside!==b){
 pos.y=inside.level(pos.z)
 if(atExit()&&pos.z>inside.d/2-.58)corridor()
 return
 }
 if(b.id===1&&!b.f){
  const room=n=>groundLayout.rooms.find(r=>r.name===n)
  if(pos.x<-13.8&&Math.abs(pos.z-9.45)<.85)return openRoom(room('1A'))
  if(pos.z>17.8&&Math.abs(pos.x+8.5)<.95)return openRoom(room('展厅'))
  if(pos.z>17.8&&Math.abs(pos.x-8.5)<.95)return openRoom(room('1B'))
  if(Math.abs(pos.x)<2.2&&pos.z>17.8)return leaveRoom()
  return
 }
 if(!b.f&&Math.abs(pos.x)<1.5&&pos.z>4.5)return leaveRoom()
 let d=b.levels[b.f].rooms.find(r=>Math.abs(pos.x-r.x)<.87)
 if(d&&pos.z<.44)openRoom(d)
}
function groundDoorAt(){
 if(pos.z>16.0&&Math.abs(pos.x+8.5)<1.2)return groundLayout.rooms.find(r=>r.name==='展厅')
 if(pos.z>16.0&&Math.abs(pos.x-8.5)<1.2)return groundLayout.rooms.find(r=>r.name==='1B')
 if(pos.x<-11.8&&Math.abs(pos.z-9.45)<1.2)return groundLayout.rooms.find(r=>r.name==='1A')
 return null
}
function groundExitReady(){return pos.z>15.8&&Math.abs(pos.x)<2.15&&cos(yaw)<0}
function classroom(){
 let c=today().find(c=>!records[c.code]&&t<c.end)
 if(!c||c.room!==door?.name)return
 show(c.code+' · '+c.room,'<p>'+c.name+'<br>'+fmt(c.start)+' – '+fmt(c.end)+'　'+(t>c.start?'迟到 '+Math.ceil(t-c.start)+' 分钟':'可准时入座')+'</p>',[[t<c.start?'入座并等到开课':'进入 Lecture',()=>{
 t=Math.max(t,c.start);lesson={...c,late:t>c.start};rate=1
 let z=roomId===2?1.4:.26;pos.set(roomId===2?1.29:1.26,inside.level(z),z);pitch=.04;yaw=0
 inside.display(ctx=>{ctx.fillStyle='#e5ecf6';ctx.fillRect(0,80,1152,133);ctx.fillStyle='#234657';ctx.font='bold 52px system-ui';ctx.fillText(c.code+'   '+c.name+'   /   '+c.room,56,169)})
 },true]])
}
const notes={
 COMP2119:'栈只允许在顶部插入和取出元素。比如浏览器保存访问记录时，按一次后退，会先回到最近浏览的页面。插入叫 push，取出叫 pop。',
 COMP2120:'位是二进制信息的基本单位，可以表示 0 或 1。八个位组成一个字节，能表示 256 种不同状态。',
 COMP2501:'三套房的价格是 200 万、210 万和 2000 万。均价超过 800 万，而中位数仍为 210 万。选择统计量时要考虑极端值。',
 SDST2601:'如果第一次抛硬币不会改变第二次的结果，两次试验就是独立的。计算二者同时发生的概率时，将单次概率相乘。',
 COMP2121:'集合只记录成员是否出现。顺序和重复次数都不影响集合，基数就是不同成员的数量。',
 COMP3314:'训练集用来拟合参数，测试集用来评估模型对新样本的表现。两者表现差距过大可能意味着过拟合。',
 COMP3278:'同名学生可以选同一门课，但每人都有唯一学号。用学号作为学生表的主键，就能准确定位一条记录。',
 COMP3270:'广度优先搜索先处理距离起点最近的一层，再处理下一层。用队列保存已发现但还未访问的节点，可保持发现顺序。'
}
function attend(){
 show(lesson.code+' · '+lesson.name,'<p>'+notes[lesson.code]+'</p>',[['随堂练习',quiz,true]])
}
function quiz(){
 let c=lesson
 show(c.code+' · 随堂练习','<p>'+c.q+'</p>',c.options.map((a,i)=>[a,()=>{
 records[c.code]=(c.late?'迟到':'准时')+(i==c.answer?' · 回答正确':' · 已听课')
 t=c.end;lesson=null;pos.set(0,inside.level(.2),.2);yaw=pi;pitch=.08
 show(i==c.answer?'回答正确':'再想一想','<p>正确答案是 '+c.options[c.answer]+'。<br>'+fmt(t)+' 下课，已记录出勤。</p>',[['起身',()=>{},true],['查看日程',timetable]])
 }]))
}
function drawMap(canvas,full=false){
 let a=canvas.getContext('2d'),scale=full? .68:ride?.44:3.15,n=canvas.width
 a.setTransform(1,0,0,1,0,0);a.fillStyle='#d6e7bd';a.fillRect(0,0,n,n)
 a.translate(n/2,n/2);a.scale(scale,scale);a.translate(full?-338:-pos.x,full?373:-pos.z)
 a.fillStyle='#b1c3b6'
 for(let [x,z,r,b] of walls)a.fillRect(x,z,r-x,b-z)
 a.fillStyle='#fffef2'
 for(let [x,z,l,v] of roads)a.fillRect(x-(v?6:l/2),z-(v?l/2:6),v?12:l,v?l:12)
 a.lineJoin='round';a.lineCap='round'
 paths.forEach((points,i)=>{
 a.strokeStyle=i?'#603b94':'#c44932';a.lineWidth=full?3.7:5/scale
 a.beginPath();points.forEach(([x,z])=>a.lineTo(x,z));a.stroke()})
 function dot(x,z,c,r){a.fillStyle=c;a.beginPath();a.arc(x,z,r/scale,0,pi*2);a.fill();a.strokeStyle='white';a.lineWidth=3/scale;a.stroke()}
 for(let [x,z] of racks)dot(x,z,'#168075',full?7:10)
 for(let [x,z] of [...stops,hall,club,cds2])dot(x,z,'#f5af25',full?8:11)
 if(full){
 a.font='bold 24px system-ui';a.fillStyle='#183f39'
 for(let [x,z,s] of [[12,43,'集睿西门'],[21,-115,'集睿公寓'],[701,-787,'⑤'],[676,-746,'CDS-1'],[684,-672,'CDS-2'],[648,-716,'到站'],[616,-641,'返程站']])a.fillText(s,x,z)
 }
 a.translate(pos.x,pos.z);a.rotate(-yaw-(bike?cycles3d.ride.rotation.y:0));a.fillStyle='#063d41';a.strokeStyle='white';a.lineWidth=3/scale
 a.beginPath();for(let [x,y] of [[0,-20],[13,15],[0,10],[-13,15]])a.lineTo(x/scale,y/scale);a.closePath();a.fill();a.stroke()
}
function mapView(){show('张江通学地图','<canvas width="760" height="760" id="big" style="width:100%;border-radius:15px"></canvas><p style="color:#bb472e">红线　西门 → 校园</p><p style="color:#603b94">紫线　校园 → 西门</p><small>绿色圆点为共享单车 · 上北下南 · 根据路线截图缩尺绘制</small>');drawMap($('big'),true)}
function pause(){show('张江 · 上学模拟器','<p>下车后前往东侧中间的 CDS-1，正门已改到南侧，与 CDS-2 正门相对；五号楼正门同样朝南。进大堂后右侧是阶梯与键盘墙，左侧是大屏，大屏右侧的小门通往 1A 阶梯教室；前方刷脸闸机后是 8 台银色电梯，左 4 右 4。靠近右侧最近的一部按 E 呼梯，进轿厢点楼层数字，开门后按 S 退出；也可走右侧阶梯上 2F。两端车站旁有共享单车，每程 3 元。下课后从南草坪外的返程站返程。</p><p>拖动视角，滚轮调距离。按 E 互动，M 看地图，T 查课表。1× 时 12 秒为游戏内 1 分钟。</p>',[['继续',()=>{},true],['选择教学日',chooseDay],['重新开始',()=>{wallet=3000;reset()}]])}
$('pause').onclick=pause;$('map').onclick=mapView;$('schedule').onclick=timetable
$('speed').onclick=()=>rate=rate==1?6:rate==6&&!bike?30:1
$('action').onclick=()=>action?.()
const views=[
 ['公寓鸟瞰',[99,15,-7],[177,164,177]],
 ['中央庭院',[98,19,-60],[97,1.75,27]],
 ['住宅立面',[130,18,-62],[100,2,-24]],
 ['南草坪',[X,6,Z-30],[X,1.68,Z-9]],
 ['大台阶',[X,11,Z-159],[X+6,1.7,Z-115]],
 ['校园鸟瞰',[X,10,Z-102],[X+82,182,Z+109]],
 ['CDS-1 入口',[X+58,4.6,Z-87.5],[X+58,4.9,Z-67]],
 ['CDS-2 入口',[X+58,4.0,Z-60.5],[X+58,4.8,Z-81]],
 ['五号楼',[X+58,3.6,Z-150.5],[X+58,4.8,Z-137]],
 ['下沉庭院',[X-14,3,Z-130],[X+21,18,Z-110]]
]
let view=-1,evening=false,focus=new T.Vector3(),orbit=new T.Spherical(),zoom=1
function inspect(i){
 keys.clear();view=(i+views.length)%views.length
 const [name,target,from]=views[view]
 focus.fromArray(target);orbit.setFromVector3(new T.Vector3(...from).sub(focus));zoom=1
 $('title').textContent=(view+1)+' / '+views.length+'　'+name
 document.body.classList.add('visiting')
}
$('visit').onclick=()=>inspect(0)
$('next').onclick=()=>inspect(view+1)
$('prev').onclick=()=>inspect(view-1)
$('toggleLight').onclick=()=>{evening=!evening;$('toggleLight').textContent=evening?'日景':'夜景'}
$('exit').onclick=()=>{view=-1;document.body.classList.remove('visiting');cam.zoom=1;cam.updateProjectionMatrix();lastUI=-1}
onkeydown=e=>{
 if(panel.open||e.repeat)return
 const k=e.key.toLowerCase()
 if(view>=0){
 if(k==='escape'||k==='b')$('exit').click()
 if(k==='arrowleft')$('prev').click()
 if(k==='arrowright')$('next').click()
 if(k==='n')$('toggleLight').click()
 if(/^[1-9]$/.test(k))inspect(+k-1)
 if(k==='0')inspect(9)
 return
 }
 if(k==='b'&&!inside&&!bike&&!ride){inspect(0);return}
 if(sport&&(k==='escape'||k==='q')){endSport();return}
 if(sport&&k===' '){e.preventDefault();sport.hit();return}
 if(inside&&inside===towerHall&&inside.inCar(pos)){
 if(k==='q'||k==='r'){inside.selected=(inside.selected+(k==='q'?-1:1)+inside.max)%inside.max;return}
 if(/^[1-9]$/.test(k)){inside.press(+k-1);return}
 }
 keys.add(k)
 if(k=='e')action?.()
 if(k=='v')first=!first
 if(k=='m'&&!inside)mapView()
 if(k=='t')timetable()
 if(k=='escape')pause()
}
onkeyup=e=>keys.delete(e.key.toLowerCase())
onblur=()=>keys.clear()
for(let b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)}
 b.onlostpointercapture=()=>keys.delete(b.dataset.key)
}
let first=true,drag
let tap
$('world').onpointerup=e=>{
 if(tap&&Math.hypot(tap.clientX-e.clientX,tap.clientY-e.clientY)<5&&inside&&inside===towerHall&&inside.inCar(pos))inside.click(cam,e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
 tap=null
}
$('world').onpointerdown=e=>{tap=e
 drag=e;$('world').setPointerCapture(e.pointerId)}
$('world').onpointermove=e=>{if(drag&&view>=0){orbit.theta-=(e.clientX-drag.clientX)*.004;orbit.phi=clamp(orbit.phi-(e.clientY-drag.clientY)*.004,.035,Math.acos(clamp((1.65-focus.y)/orbit.radius,-1,1)));drag=e;return}
 if(drag&&sport){sport.aim?.((e.clientX-drag.clientX)*.004);drag=e;return}
 if(drag&&(!lesson||inside)){yaw-=(e.clientX-drag.clientX)*.006;pitch=clamp(pitch+(e.clientY-drag.clientY)*.004,-1.42,1.36);drag=e}}
$('world').onlostpointercapture=()=>drag=null
$('world').onwheel=e=>view>=0?zoom=clamp(zoom-e.deltaY*.001,.65,3.5):dist=clamp(dist+e.deltaY*.009,2,11)
function blocked(x,z,r=.38){
 if(inside)return inside.blocked(x,z)
 return Math.hypot(x-site.cx,z-site.cz)<site.rad+r||x< -65||x>804||z>132||z< -916||walls.some(([a,b,c,d])=>x>a-r&&x<c+r&&z>b-r&&z<d+r)
}
function move(dt){
 let f=(keys.has('w')||keys.has('arrowup'))-(keys.has('s')||keys.has('arrowdown')),r=(keys.has('d')||keys.has('arrowright'))-(keys.has('a')||keys.has('arrowleft'))
 let len=Math.hypot(f,r)
 if(len){
 let spd=inside?(towerHall.id===1&&towerHall.f===0?2.7:2.15):keys.has('shift')?8:3.6
 let speed=spd*dt/len,x=(r*cos(yaw)-f*sin(yaw))*speed,z=(-r*sin(yaw)-f*cos(yaw))*speed
 if(inside&&inside===towerHall){
 const was=inside.inCar(pos)
 inside.walk(pos,pos.x+x,pos.z);inside.walk(pos,pos.x,pos.z+z)
 let turned=false
 if(inside.arrivalYaw!==undefined){yaw=inside.arrivalYaw;pitch=.06;inside.arrivalYaw=undefined;turned=true}
 if(!was&&inside.inCar(pos)){yaw=inside.id===1?-pi/2:0;pitch=.11;turned=true}
 player.rotation.y=turned?yaw:Math.atan2(-x,-z)
 }else{
 if(!blocked(pos.x+x,pos.z))pos.x+=x
 if(!blocked(pos.x,pos.z+z))pos.z+=z
 player.rotation.y=Math.atan2(-x,-z)
 }
 walking+=speed*3.2
 }
 if(inside){threshold();return}
 const mz=-r*sin(yaw)-f*cos(yaw)
 for(const [id,d] of [[1,doors.cds1],[5,doors.club]]){
  if(mz<-.1&&Math.abs(pos.x-d.x)<1.8&&pos.z>d.z+.15&&pos.z<d.z+1.4)return enter(id)
 }
 let depth=Z-pos.z-133.8
 let steps=Math.min(42,Math.max(0,Math.floor(depth/7.2)*14+Math.min(14,Math.floor(depth%7.2/.4)+1)))
 pos.y=depth>=0&&depth<30&&Math.abs(pos.x-X)<16.5?.16+steps*.16:.16
 player.userData.limbs.forEach((l,i)=>l.rotation.x=len?sin(walking)*.39*[1,-1,-1,1][i]:0)
 player.userData.knees.forEach((k,i)=>k.rotation.x=len?-.52*Math.max(0,Math.cos(walking+i*pi)):0)
 if(distance(hall)<16)arrived=true
 if(distance(stops[0])<8)arrived=false
}
function camera(){
 player.visible=!ride&&!lesson
 if(sport){sport.camera(cam);return}
 if(inside){
 cam.position.copy(pos);cam.position.y+=lesson?1.21:1.62
 cam.rotation.order='YXZ';cam.rotation.set(-pitch,yaw,0);cam.updateMatrixWorld()
 return
 }
 if(bike){
 let g=cycles3d.ride
 player.visible=!first
 cam.position.copy(g.position)
 let angle=g.rotation.y+yaw
 cam.rotation.set(-pitch-(first?.18:.29),angle,0,'YXZ')
 cam.position.y+=first?1.61:2.43
 if(!first){cam.position.x+=sin(angle)*4.2;cam.position.z+=cos(angle)*4.2}
 cam.updateMatrixWorld()
 for(let bus of fleet.flat())if(bus.visible){
 const p=bus.worldToLocal(cam.position.clone())
 if(Math.abs(p.x)<5.8&&Math.abs(p.z)<1.9)bus.visible=false
 }
 return
 }
 if(first&&!ride){
 player.visible=false
 cam.position.copy(pos);cam.position.y+=1.62
 cam.rotation.order='YXZ';cam.rotation.set(-pitch,yaw,0);cam.updateMatrixWorld()
 return
 }
 let angle=yaw,range=dist,tilt=pitch
 if(ride){
 const {v}=sample(ride);angle+=Math.atan2(-v.x,-v.z)+.47;range=15;tilt=.48+pitch*.32
 }
 let dx=sin(angle)*cos(tilt),dz=cos(angle)*cos(tilt)
 if(!ride)for(let i=.55;i<range;i+=.22)if(blocked(pos.x+dx*i,pos.z+dz*i,.15)||fleet.flat().some(g=>{
 if(!g.visible)return false
 const p=g.worldToLocal(new T.Vector3(pos.x+dx*i,pos.y+1.38+sin(tilt)*i,pos.z+dz*i))
 return Math.abs(p.x)<5.2&&Math.abs(p.z)<1.55&&p.y<3.25
 })){range=i-.17;break}
 let target=pos.clone();target.y+=ride?1.6:1.38
 cam.position.set(target.x+dx*range,target.y+sin(tilt)*range,target.z+dz*range);cam.lookAt(target);cam.updateMatrixWorld()
 if(!ride){
 for(let g of fleet.flat()){
 if(!g.visible)continue
 let local=g.worldToLocal(cam.position.clone())
 if(Math.abs(local.x)<5.4&&Math.abs(local.z)<1.65&&local.y<3.5)g.visible=false
 }
 }
}
function endSport(){cam.zoom=1;cam.updateProjectionMatrix();sport.stop();sport=null;changed()}
$('quit').onclick=endSport
function ui(){
 $('sunIcon').style.display=t<1080&&weather.label==='晴'?'':'none'
 $('weather').textContent=weather.label 
 let near=distance(stops[0])<distance(stops[1])?0:1
 let c=today().find(c=>!records[c.code]&&t<c.end),next=fixed[near].find(m=>m>t)
 let area=lesson?lesson.room+' 教室':ride?ride.dir?'返程校车':'去程校车':pos.x<205&&pos.z>-92?'集睿公寓':pos.x>535&&pos.z<Z?'张江基地':'张江科学城'
 $('time').textContent=fmt(t);$('place').innerHTML='<small>'+dayName()+'</small>'+area;$('speed').textContent=rate+'×'
 let target=near&&c?hall:stops[near],goal=near?c?'前往 '+c.room+' 教室':'乘校车回公寓':c?'前往西门校车站':'结束教学日'
 let sub=c?fmt(c.start)+'　'+c.code+' · '+c.name:'今日课程已结束'
 let label=near&&c?'CDS-1':near?'返程校车站':'西门校车站',prompt='',stage='今日行程'
 action=null
 if(ride){
 target=null;let end=ride.dep+minutes[ride.dir]
 stage=ride.mini?'20 座中巴 · '+Math.min(20,1+Math.floor((t-ride.open)*2))+'/20':'校车 · '+fmt(ride.dep)+' 发车'
 goal=t<ride.dep?'等待发车':ride.dir?'返回集睿公寓':'前往张江基地'
 sub='预计 '+fmt(end)+' 到站';prompt=t<ride.dep?'快进至发车':'直接到站'
 action=()=>{t=Math.max(t,t<ride.dep?ride.dep:end);transit()}
 }else if(lesson){
 target=null;stage=lesson.code+' · '+lesson.room;goal=lesson.name;sub=fmt(lesson.end)+' 下课';prompt='听课与练习';action=attend
 }else if(!inside){
 if(bike){
 target=null;stage='共享单车 · '+(bike.i?'返回公寓':'前往校园')
 goal=(bike.v*3.6).toFixed(1)+' km/h　余 '+Math.ceil(bike.len-bike.s)+' m'
 sub='沿线骑行 · W 加速 / S 刹车 · 到站自动还车'
 prompt=bike.cruise?'取消巡航':'开启巡航';action=()=>bike.cruise=!bike.cruise
 }else{
 if(distance(stops[near])<5){prompt='候车 / 上车';action=()=>station(near);if(!near&&!c){prompt='结束今天';action=summary}}
 if(distance(hall)<4.7){prompt='进入 CDS-1';action=()=>enter(1)}
 if(distance(club)<4.7){prompt='进入五号楼';action=()=>enter(5)}
 if(distance(cds2)<4.7){prompt='CDS-2 · 暂未开放';action=()=>show('CDS-2','<p>CDS-2 目前仅开放外观，暂未开放进入。</p>')}
 if(near&&distance(club)<32&&distance(club)<distance(hall)){label='五号楼';target=club}
 if(target!=hall&&next)stage='下一班校车　'+fmt(next)
 if(!near&&c&&!next){target=racks[0];label='共享单车';goal='查看中巴或骑车去学校'}
 if(t>=1200&&!prompt&&distance(stops[0])>=5){prompt='结束今天';action=summary}
 }
 if(!bike&&distance(racks[near])<4.9){
 prompt='解锁共享单车 · ¥3';action=()=>unlock(near)
 goal=near?'骑回公寓':'骑车去学校';sub='每程 3 元 · 到站自动还车'
 }else if(!bike&&distance(racks[near])<32)sub+=' · 单车 '+Math.round(distance(racks[near]))+' m'
 }
 $('cash').textContent='¥ '+wallet
 $('visit').hidden=!!inside||!!bike||!!ride
 if(inside){
 target=null
 const b=towerHall,f=b.f+1,ground=b.id===1&&b.f===0
 let zone='走廊'
 if(door)zone=door.name
 else if(b.inCar(pos))zone='电梯'
 else if(ground){
  if(pos.z<8.35)zone='电梯厅'
  else if(pos.y>.08)zone='阶梯'
  else if(pos.x<-11.8&&pos.z<12.0)zone='1A · 大屏'
  else if(pos.z<12.0)zone='刷脸门禁'
  else zone='大堂'
 }else if(b.flight!==null)zone='楼梯'
 else if(pos.z>5)zone='共享区'
 $('place').innerHTML='<small>'+(b.id===1?'CDS-1':'五号楼')+' · '+f+'F</small>'+zone
 if(!lesson){
 if(ground&&!door){
  if(pos.y>.08){stage='阶梯 · 2F';goal='沿阶梯上行至 2F';sub='沿右侧阶梯上行 · 到达 2F'}
  else if(pos.z<8.35){stage='电梯厅';goal='电梯厅 · 8 台银色电梯';sub='左 4 右 4 · 靠近右侧最近的一部，按 E 呼梯'}
  else if(pos.z<12.0){stage='刷脸门禁';goal='刷脸通行';sub='靠近自动识别人脸 · 闸机后为 8 台银色电梯'}
  else{stage='CDS-1 大堂';goal='CDS-1 大堂';sub='右侧阶梯与键盘墙 · 左侧大屏 · 大屏右侧小门进 1A'}
 }else{
  stage=b.id===1&&c?fmt(c.start)+' · '+c.room+' 教室':f+'F'
  goal=door?.name||b.levels[b.f].rooms.map(r=>r.name).join('   /   ')||'办公区'
  sub=b.id===1?(b.f>=1&&b.f<=6?'楼梯与电梯在东侧 · 楼梯对面通往共享区':'楼梯与电梯在东侧 · 走廊尽端为教室'):'左侧楼梯 · 右侧电梯 · 一楼出楼'
  if(!door&&b.id===1&&pos.z>4.67){
   goal=pos.z<15?'窗边走廊':pos.x>3?'工作区':'共享学习区'
   sub='沿黄白拼花走廊返回电梯厅'
  }else if(!door&&b.id===5&&pos.z>5){
   goal=pos.z<15?'窗边走廊':pos.x>3?'工作区':'共享学习区'
   sub='沿黄白拼花走廊返回电梯厅'
  }
 }
 if(door){
 sub=roomId===3?'大堂右侧是餐厅':roomId===4?'靠近球桌或器械按 E 互动':ground?'从进门处返回大堂':'从进门处返回走廊'
 if(atExit()&&cos(yaw)<0){prompt=ground?'返回大堂':'返回走廊';action=corridor}
 if(c&&c.room===door.name){prompt='入座 · '+c.code;action=classroom}
 if(roomId===4){
 const choice=sport||inside.gym.near(pos)
 if(sport){
 stage=sport.name;goal=sport.stats();sub=sport.help
 prompt=sport.button;action=sport.hit
 }else if(choice){prompt=choice.name;action=()=>{sport=choice;sport.start();changed()}}
 }
 }else if(b.inCar(pos)){
 goal=b.ready()?'已开门 · S 后退离开': '电梯运行中 · 前往 '+(b.dest+1)+'F'
 sub='点击轿厢按钮 · Q / R 选择 · E 确认'
 if(b.ready()){prompt='前往 '+(b.selected+1)+'F';action=()=>b.press(b.selected)}
 }else if(ground){
  if(b.liftApproach(pos)){
   goal=b.ready()?'走进电梯':b.car!==b.dest?'电梯到达中':'电梯'
   sub='靠近右侧银色电梯 · 按 E 呼梯 · 进入后点击楼层'
   if(!b.ready()&&b.car===b.dest){prompt='呼叫电梯';action=b.call}
  }
  const gr=groundDoorAt()
  if(gr){prompt='进入 '+gr.name+(gr.id===2?' 阶梯教室':'');action=()=>openRoom(gr)}
  else if(groundExitReady()){prompt='走出大楼';action=leaveRoom}
 }else if(b.flight!==null){goal='楼梯间';sub='到平台后绕过扶手，折返前进'}
 else if(b.id===1&&b.liftApproach(pos)){
  goal=b.ready()?'走进电梯':b.car!==b.dest?'电梯到达中':'电梯'
  sub='右侧银色电梯 · 按 E 呼梯 · 进轿厢后点击楼层'
  if(!b.ready()&&b.car===b.dest){prompt='呼叫电梯';action=b.call}
 }else if(b.id===5&&Math.abs(pos.x-8)<1.78&&pos.z<2.65){
 goal=b.ready()?'走进电梯':b.car!==b.dest?'电梯到达中':'电梯'
 sub='进轿厢后点击楼层数字'
 if(!b.ready()&&b.car===b.dest){prompt='呼叫电梯';action=b.call}
 }else if(b.id===5&&!b.f&&Math.abs(pos.x)<1.6&&pos.z>3.3&&cos(yaw)<0){prompt='走出大楼';action=leaveRoom}
 else if(pos.z<1.65){
 let d=b.levels[b.f].rooms.find(r=>Math.abs(pos.x-r.x)<1)
 if(d){prompt='进入 '+d.name;action=()=>openRoom(d)}
 }
 }
 }
 document.body.classList.toggle('cab',!!inside&&inside===towerHall&&inside.inCar(pos))
 document.body.classList.toggle('pool',sport?.name.startsWith('台球')||false)
 $('quit').hidden=!sport
 $('stage').textContent=stage;$('goal').textContent=goal;$('sub').textContent=sub
 $('action').hidden=!prompt;$('action').innerHTML='<kbd>E</kbd>　'+prompt
 let pin=$('pin');pin.hidden=!target||distance(target)<4
 if(!pin.hidden){
 const delta=Math.atan2(target[0]-pos.x,pos.z-target[1])+yaw
 const arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(delta*4/pi)%8+8)%8]
 pin.innerHTML=arrow+'　'+label+'　<b>'+Math.round(distance(target))+' m</b>'
 }
 $('map').hidden=!!inside
 $('tips').hidden=!!inside||!!bike||!!ride
 if(!inside)drawMap($('map'))
}
let last=performance.now(),lastUI=-1
function frame(now){
 requestAnimationFrame(frame)
 let dt=clamp((now-last)/1000,0,.1);last=now
 if(panel.open||document.hidden)return
 if(view>=0){
 player.visible=false;cam.zoom=zoom;cam.updateProjectionMatrix()
 cam.position.setFromSpherical(orbit).add(focus);cam.lookAt(focus)
 }else{
 if(!lesson)t=Math.min(1320,t+dt*(bike?Math.min(rate,6):rate)/12)
 if(t>=1320){t=1319;summary();return}
 if(!inside)transit();if(inside&&inside===towerHall)inside.tick(pos,dt)
 if(sport)sport.tick(dt,keys)
 else if(bike)pedal(dt)
 else if(!ride&&!lesson)move(dt)
 camera()
 }
 const cloud=weather.update(t,dt,cam)
 if(inside){
 if(inside===towerHall){
 const light=(1-.52*cloud)*(1-.89*clamp((t-1000)/110,0,1))
 inside.scene.background.setHex(0xc7e2f2).multiplyScalar(light)
 inside.ambient.intensity=towerHall.id===1?(towerHall.f===0?.72+.26*light:1.85+.35*light):1.5+.52*light
 }
 if(inside.fill){
 const light=(1-.56*cloud)*(1-.82*clamp((t-1000)/110,0,1))
 inside.fill.intensity=light*(roomId===3?.36:.96)
 inside.scene.background.setHex(0xc9e0ef).multiplyScalar(light)
 }
 if(now-lastUI>75||lastUI<0){ui();lastUI=now}
 renderer.render(inside.scene,cam);return
 }
 let night=view>=0?Number(evening):clamp((t-1000)/110,0,1)
 site.illuminate(night,now)
 surf.dome.position.copy(cam.position);surf.daylight.value=1-night;sun.intensity=(2.35-night*2.3)*(1-.94*cloud);sky.intensity=(1.64-night*1.07)*(1-.18*cloud)
 const angle=(t-720)/780*Math.PI
 surf.sunDir.value.set(-sin(angle),Math.max(.25,cos(angle)),.58).normalize()
 sun.color.setHex(0xfff3dd).lerp(new T.Color(0xffaf72),Math.abs(sin(angle))**4)
 sky.color.setHex(0xfffaff).lerp(new T.Color(0xc5dbf4),cloud)
 scene.background.setHex(0x90d7fb).lerp(new T.Color(0x24314b),night);scene.fog.color.setHex(0xe3e9ec).lerp(new T.Color(0x39394a),night)
 lights.forEach(l=>l.isLight?l.intensity=night*22:l.visible=night>.45)
 const farView=view>=0&&orbit.radius>120
 const span=farView?158:60
 Object.assign(sun.shadow.camera,{left:-span,right:span,bottom:-span,top:span,far:510})
 sun.shadow.camera.updateProjectionMatrix()
 sun.target.position.copy(view>=0?focus:lesson?cam.position:pos)
 sun.position.copy(sun.target.position).addScaledVector(surf.sunDir.value,210)
 scene.fog.density=(farView?.0027:.0038)+cloud*.005;scene.fog.color.multiplyScalar(1-.46*cloud)
 if(view<0&&(now-lastUI>75||lastUI<0)){ui();lastUI=now}
 renderer.render(scene,cam)
}
frame(last)

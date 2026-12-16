import {person} from './people.js'
import * as T from 'three'
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.029,24,18)
function part(g,x,y,z,w,h,d,c,geo=cube){
 const m=new T.Mesh(geo,new T.MeshPhongMaterial({color:c,shininess:57}))
 m.scale.set(w,h,d);m.position.set(x,y,z);g.add(m);m.castShadow=m.receiveShadow=true;return m
}
function billiards(scene){
 const table=new T.Group();table.position.set(6.1,.836,1.6);scene.add(table)
 let balls=[],angle=0,power=65,moving=false,score=0,shots=0
 const guide=part(table,0,.014,0,.009,.008,1,0xfff7be)
 const cue=part(table,0,.025,0,.017,.017,.67,0xe3b575)
 const colors=[0xffffff,0xffc11a,0x1748ba,0xd91929,0x6e3c95,0xff8031,0x31ad76,0x952533,0x16131b]
 function ball(x,z){
 let n=balls.length,m=part(table,x,0,z,1,1,1,colors[n>8?n-8:n],sphere)
 if(n>8)part(m,0,0,0,.0295,.031,.0295,0xffffff,new T.CylinderGeometry(1,1,1,24))
 balls.push({m,p:m.position,v:new T.Vector3(),start:m.position.clone()})
 }
 ball(0,1.04)
 for(let i=0;i<5;i++)for(let j=0;j<=i;j++)ball((j-i/2)*.059,-.5-i*.052)
 const white=balls[0]
 function step(dt){
 for(let a of balls){
 if(!a.m.visible)continue
 let {p,v}=a
 p.addScaledVector(v,dt)
 a.m.rotation.x+=v.z*dt/.029;a.m.rotation.z-=v.x*dt/.029
 v.setLength(Math.max(0,v.length()-.59*dt))
 if(Math.abs(p.x)>.804&&(Math.abs(p.z)>1.67||Math.abs(p.z)<.078)){
 a.m.visible=false;v.setScalar(0);if(a!==white)score++
 continue
 }
 for(let [k,b] of [['x',.866],['z',1.747]])if(Math.abs(p[k])>b){p[k]=Math.sign(p[k])*b;v[k]*=-.82}
 }
 for(let i=0;i<balls.length;i++)for(let j=0;j<i;j++){
 let a=balls[i],b=balls[j]
 if(!a.m.visible||!b.m.visible||a.p.distanceToSquared(b.p)>.058**2)continue
 let n=a.p.clone().sub(b.p),gap=.058-n.length();n.normalize()
 a.p.addScaledVector(n,gap*.501);b.p.addScaledVector(n,-gap*.501)
 let u=(b.v.dot(n)-a.v.dot(n))*.975
 if(u>0){a.v.addScaledVector(n,u);b.v.addScaledVector(n,-u)}
 }
 moving=balls.some(a=>a.v.lengthSq()>.00001)
 if(!moving&&!white.m.visible){
 white.p.copy(white.start)
 while(balls.some(a=>a.m.visible&&a.p.distanceTo(white.p)<.062))white.p.z-=.066
 white.m.visible=true
 }
 }
 function aim(delta){if(!moving)angle+=delta}
 return {name:'台球 · 自由练习',x:6.1,z:1.6,w:1.01,d:1.9,button:'击球 / 清台后重开',
 help:'左右瞄准 · 上下调力度 · 空格击球 · Q 离开',
 stats:()=>score+' / 15 球　'+shots+' 杆　'+Math.round(power)+'%',
 start(){},stop(){cue.visible=guide.visible=false;while(moving)step(.004)},aim,
 hit(){
 if(moving)return
 if(score===15){
 for(let a of balls){a.p.copy(a.start);a.m.visible=true;a.v.setScalar(0)}
 score=shots=angle=0;return
 }
 white.v.set(Math.sin(angle),0,-Math.cos(angle)).multiplyScalar(power*.052)
 shots++;moving=true
 },
 tick(dt,k){
 if(moving)for(let i=0;i<Math.ceil(dt*250);i++)step(dt/Math.ceil(dt*250))
 let key=(a,b)=>Number(k.has(a)||k.has(b))
 aim((key('d','arrowright')-key('a','arrowleft'))*dt*(k.has('shift')?.13:1.2))
 power=T.MathUtils.clamp(power+dt*45*(key('w','arrowup')-key('s','arrowdown')),10,100)
 guide.visible=cue.visible=!moving&&score<15
 for(let [m,r] of [[guide,.54],[cue,-.44]]){
 m.rotation.y=-angle;m.position.x=white.p.x+r*Math.sin(angle);m.position.z=white.p.z-r*Math.cos(angle)
 }
 },
 camera(cam){
 cam.position.set(6.1,2.7,1.6)
 cam.zoom=Math.min(.78,cam.aspect>1.15?cam.aspect*.62:cam.aspect*1.15);cam.updateProjectionMatrix()
 cam.rotation.set(-Math.PI/2,0,cam.aspect>1.15?Math.PI/2:0,'XYZ')
 cam.updateMatrixWorld()
 }}
}
export function equipment(scene){
 const items=[billiards(scene)]
 const athlete=person(0xe0ddd1,0x382a27,null)
 scene.add(athlete);athlete.visible=false
 const {limbs,knees}=athlete.userData
 const arms=[-1,1].map(s=>{
 const arm=new T.Group();athlete.add(arm)
 let sleeve=part(arm,0,0,0,1,1,1,0xe0ddd1,new T.SphereGeometry(.5,14,12))
 let fore=part(arm,0,0,0,1,1,1,0xe6b18c,new T.SphereGeometry(.5,14,12))
 let hand=part(arm,0,0,0,.085,.109,.096,0xe6b18c,new T.SphereGeometry(.5,14,12))
 const up=new T.Vector3(0,1,0),shoulder=new T.Vector3(s*.216,1.41,0)
 function link(m,a,b,r){
 m.position.lerpVectors(a,b,.5);m.scale.set(r,a.distanceTo(b)+.071,r)
 m.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())
 }
 return (x,y,z)=>{
 let end=hand.position.set(s*x,y,z)
 let axis=end.clone().sub(shoulder).normalize()
 let bend=new T.Vector3(s*.36,-1,.19)
 bend.addScaledVector(axis,-bend.dot(axis)).normalize()
 let elbow=shoulder.clone().lerp(end,.5).addScaledVector(bend,Math.sqrt(Math.max(.001,.31**2-shoulder.distanceToSquared(end)*.25)))
 link(sleeve,shoulder,elbow,.129);link(fore,elbow,end,.092)
 }
 })
 function machine(name,x,z,type){
 const run=type===0,g=new T.Group();scene.add(g);g.position.set(x,0,z+(type===1?.52:0))
 let reps=0,speed=6,meters=0,phase=0,active=false
 if(run){
 for(let i=0;i<8;i++)part(g,0,.286,-.86+i*.24,.72,.005,.012,0x616b72)
 }else if(type===2){
 for(let s of [-1,1]){
 const lever=new T.Group();scene.add(lever);lever.position.set(x+.24+s*.49,1.3,z-.61)
 part(lever,0,0,.62,.068,.068,1.24,0x202327)
 part(lever,0,0,1.14,.11,.11,.29,0x43464b)
 g.userData.levers??=[];g.userData.levers.push(lever)
 }
 for(let i=0;i<5;i++)part(g,-.49,.934+i*.076,-.42,.43,.06,.16,0x222a33)
 }else{
 for(let s of (type===1?[-1,1]:[0])){
 const y=type===1?.96:1.42
 const bar=(x,r,length,c)=>part(g,x,y,0,r,length,r,c,new T.CylinderGeometry(1,1,1,20)).rotation.z=Math.PI/2
 bar(s*.38,.022,type===1?.41:2.62,0xbac3cd)
 for(let j of [-1,1])for(let i=0;i<(type===1?1:3);i++)bar(s*.38+j*(type===1?.15:.99+i*.073),type===1?.114:.22,.072,0x202627)
 }
 }
 function pose(){
 const bend=Math.sin(phase*Math.PI)**2
 athlete.rotation.y=type===1||type===2?Math.PI:0
 athlete.position.set(x+(type===2?.25:0),run?.282+.04*Math.abs(Math.sin(meters*4)):type===1?-.28:type===2?-.22:g.position.y,z+(type===1?.26:type===2?.39:type===3?-.08:0))
 for(let i=0;i<2;i++){
 const arm=limbs[i*2],leg=limbs[i*2+1],knee=knees[i],stride=Math.sin(meters*4+i*Math.PI)
 arm.visible=run;arm.rotation.x=-stride*.67
 let a=run?.26+.7*stride:type===3?Math.acos(1-.6*bend/.9):Math.PI/2
 leg.rotation.x=a
 knee.rotation.x=run?-.23-.93*Math.max(0,-stride):type===3?-2*a:-a
 if(type===3)athlete.position.z+=.14*bend
 if(type===1)arms[i](.38,1.24+.49*bend,-.26)
 if(type===2){
 g.userData.levers[i].position.z=z-.61+.39*bend
 arms[i](.49,1.52,-.14-.39*bend)
 }
 if(type===3)arms[i](.49,1.42,.08-.28*bend)
 }
 for(let child of athlete.children.slice(-2))child.visible=!run
 }
 items.push({x,z,w:type===3?1.29:type===2?.79:.48,d:run?1.08:.87,name,
 start(){active=run;athlete.visible=true;pose()},stop(){athlete.visible=false;active=false;phase=0;g.position.y=0;pose()},
 button:run?'开始 / 暂停':'做一次',help:run?'W / S 调速 · 空格暂停 · Q 离开':'按空格完成一次动作 · Q 离开',
 hit(){if(run)active=!active;else if(!active)active=true},
 stats:()=>run?(active?'':'暂停 · ')+speed.toFixed(1)+' km/h　'+meters.toFixed(1)+' m':reps+' 次'+(active?' · 发力中':''),
 tick(dt,k){
 if(!active)return
 if(run){
 speed=T.MathUtils.clamp(speed+dt*3*(Number(k.has('w'))-Number(k.has('s'))),2,18)
 meters+=speed*dt/3.6
 g.children.forEach((m,i)=>m.position.z=(i*.24+meters)%1.92-.96)
 }else{
 phase=Math.min(1,phase+dt*.76)
 g.position.y=(type===3?-.6:.49)*Math.sin(phase*Math.PI)**2
 if(phase===1){phase=0;active=false;reps++}
 }
 pose()
 },
 camera(cam){
 cam.position.set(x+(run?1.47:type===2?-1.38:1.14),run?1.69:1.58,z+(run?1.04:1.95))
 cam.lookAt(x,run?1.15:1,z)
 }})
 }
 for(let x of [-9.8,-6.8,-3.8])machine('跑步机',x,5.77,0)
 for(let x of [-9.5,-5.8])machine('哑铃推举',x,-4.56,1)
 for(let z of [-5.62,-2.64,2.16,5.21])machine('坐姿推胸',-1.29,z,2)
 machine('史密斯深蹲',-9.25,.41,3)
 function near(p){
 let distance=1.47,chosen
 for(let a of items){
 let d=Math.hypot(Math.max(0,Math.abs(p.x-a.x)-a.w),Math.max(0,Math.abs(p.z-a.z)-a.d))
 if(d<distance){chosen=a;distance=d}
 }
 return chosen
 }
 return {near,items}
}

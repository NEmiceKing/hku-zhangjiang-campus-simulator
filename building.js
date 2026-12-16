import {commons} from './commons.js'
import * as T from 'three'
const lessons={1:['1A','展厅','1B'],2:['2B','2A','202'],3:['301','3A'],4:['401'],5:['5A','501'],6:['611','613'],7:['701']}
const club=['大堂 · 餐厅','台球厅 · 健身房','开放学习空间','会议室','自习室']
const cube=new T.BoxGeometry(),ink=0x124543,brass=0xc5a273,wall=0xede9df,steel=0x849198
export const groundLayout={
 outer:{x0:-15,x1:15,z0:8.4,z1:18.5,h:11.5},
 corridor:{x0:-3.6,x1:3.6,z0:0,z1:8.4,h:5.8},
 stair:{x0:8.1,x1:12.1,zBase:15.6,zTop:9.6,rise:3,steps:18,cx:10.1},
 lift:{ground:{x:3.6,z:6.65},upper:{x:17,z:2.5},bays:[1.25,3.05,4.85,6.65],activeBay:6.65,doorW:1.7,doorH:2.5},
 gates:{z:9.15,pedestals:[-2.7,-1.15,1.15,2.7],width:.28,depth:1.28},
 entrance:{x:0,z:18.5,halfW:2.7},
 rooms:[
  {name:'1A',id:2,kind:'west',x:-14.9,z:9.45,back:{x:-13.2,z:9.45,yaw:-Math.PI/2}},
  {name:'展厅',id:0,kind:'south',x:-8.5,z:18.5,back:{x:-8.5,z:16.9,yaw:0}},
  {name:'1B',id:2,kind:'south',x:8.5,z:18.5,back:{x:8.5,z:16.9,yaw:0}}
 ]
}
export function building(id,sign){
 if(id===1)return buildingCDS1(sign)
 return buildingClub(id,sign)
}
function buildingClub(id,sign){
 const scene=new T.Scene(),max=id===1?14:5,levels=[],doors=[],buttons=[],mats=new Map()
 const b={id,scene,f:0,flight:null,car:0,dest:0,open:0,called:false,selected:1,levels,max}
 const wing=id===1?commons(scene,sign):null
 const occupied=f=>id===1&&f>=1&&f<=6
 const trim=0xb5b5b3
 scene.background=new T.Color(0xc7e2f2)
 b.ambient=new T.HemisphereLight(0xfffaf4,0xc1d1e2,1.85);scene.add(b.ambient)
 const polished=new T.MeshPhongMaterial({color:0xd1ccc5,shininess:36,specular:0x535353})
 const tex=document.createElement('canvas');tex.width=tex.height=512
 const pen=tex.getContext('2d')
 pen.fillStyle='#cccac6';pen.fillRect(0,0,512,512)
 for(let j=0;j<110;j++){
 pen.beginPath();pen.strokeStyle=j%4?'#ffffff37':'#63574518';pen.lineWidth=.55+j%4*.35
 for(let i=0;i<=512;i+=3)pen.lineTo(i,(j*97%860)-245+i*.5+15*Math.sin(i*.027+j)+4*Math.sin(i*.15+j)+2*Math.sin(i*2.13))
 pen.stroke()
 }
 pen.lineWidth=2;pen.strokeStyle='#989796';pen.strokeRect(0,0,512,512)
 polished.map=new T.CanvasTexture(tex);polished.map.colorSpace=T.SRGBColorSpace;polished.map.wrapS=polished.map.wrapT=T.RepeatWrapping;polished.map.repeat.set(6,4);polished.map.anisotropy=8
 let lamp=new T.PointLight(0xffecd0,16,10)
 lamp.castShadow=true;lamp.shadow.mapSize.set(512,512);lamp.shadow.bias=-.001;scene.add(lamp)
 function box(g,x,y,z,w,h,d,c,lit=false){
 const key=c+'-'+lit
 if(!mats.has(key))mats.set(key,lit?new T.MeshBasicMaterial({color:c}):new T.MeshPhongMaterial({color:c,shininess:18}))
 let m=new T.Mesh(cube,mats.get(key));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d)
 m.castShadow=m.receiveShadow=!lit;return m
 }
 function label(g,msg,x,y,z,w,h,back=false,c=ink){
 return sign(msg,x,y,z,w,h,c,'#fff8e6',back?Math.PI:0,g)
 }
 for(let f=0;f<max;f++){
 let g=new T.Group();scene.add(g);g.position.y=3*f
 let names=id===1?lessons[f+1]||[]:[club[f]]
 let rooms=names.map((name,i)=>({name,x:names.length===1?0:names.length===3?(i-1)*2.7:i?2.7:-2.7,id:id===5?3+f:name==='展厅'?0:/[AB]$/.test(name)?2:1}))
 levels.push({g,rooms})
 const slab=(...args)=>box(g,...args)
 slab(0,-.065,2.55,22,.13,5.1,0xcfc9bb)
 for(let x=-10;x<=10;x++)slab(x,.002,2.5,.009,.004,5,0x998d7f)
 for(let z=1;z<5;z++)slab(0,.003,z,22,.004,.009,0x998d7f)
 for(let s of [-1,1]){
 slab(s*11,1.5,2.5,.14,3,5,wall)
 slab(s*10.91,1.4,2.5,.05,2.8,2.25,ink)
 let mark=label(g,(f+1)+'F',s*10.87,1.6,2.5,1.6,.85)
 mark.rotation.y=-s*Math.PI/2
 slab(0,.01,2.5+s*1.55,22,.008,.055,brass)
 slab(0,2.842,2.5+s*1.42,21,.05,.083,0xfff9df,true)
 }
 if(occupied(f)){
 slab(-9.5,1.5,5.09,3,3,.17,wall);slab(3.5,1.5,5.09,15,3,.17,wall)
 slab(-6,2.77,5.05,4,.46,.18,wall)
 label(g,'共享学习区    ↑',-6,2.75,4.93,2.1,.285,true)
 }else slab(0,1.5,5.09,22,3,.17,wall)
 for(let x of (id===1?[]:[-8,-4,4,8])){
 slab(x,1.44,4.985,2.4,2.82,.06,0x967455)
 for(let i=-8;i<=8;i++)slab(x+i*.14,1.44,4.934,.085,2.82,.05,0xb08d69)
 }
 slab(0,.09,4.98,22,.16,.055,ink)
 if(!f){
 slab(0,1.2,4.97,3.3,2.4,.08,0x597886)
 for(let i of [-1,0,1])slab(i*1.6,1.2,4.91,.06,2.4,.09,steel)
 label(g,'出口   EXIT',0,2.58,4.91,1.47,.26,true)
 }
 if(id===1){
 // Opposing stainless lift bays. The blue call station serves the moving cabin.
 slab(7.41,.014,2.5,7.12,.025,5,0xb6b5b4).material=polished
 for(let x of [5.22,8]){
 slab(x,1.19,4.807,.024,2.37,.016,0x292b2e)
 slab(x,.038,4.69,1.99,.018,.19,steel)
 }
 slab(5.22,1.19,.193,.024,2.37,.016,0x292b2e)
 slab(8,.038,.24,2,.018,.17,steel)
 for(let i=0;i<5;i++)slab(-2.9+i*1.35,2.799,2.5,.12,.018,.12,0xfff7d8,true)
 slab(-.5,2.83,2.5,8.88,.039,.138,0x38383b)
 for(let s of [-1,1]){
 const z=2.5+s*2.42
 for(let x of [3.88,6.53,9.63,10.45])slab(x,1.42,z,.77,2.84,.22,trim)
 for(let x of [5.22,8]){
 if(s===1||x!==8){
 for(let j of [-1,1])slab(x+j*.451,1.19,z-s*.025,.898,2.38,.06,0x919395)
 slab(x,2.59,z,2.04,.45,.19,trim)
 }
 for(let j of [-1,1])slab(x+j*.957,1.19,z-s*.1,.092,2.38,.21,0x696f72)
 slab(x,2.38,z-s*.14,2,.069,.14,steel)
 }
 slab(7.24,2.81,z-s*.25,7.37,.042,.1,0xfffcef,true)
 slab(6.6,2.11,z-s*.14,.11,.18,.06,0xb53b2e)
 }
 slab(7.5,2.845,2.5,6.9,.05,.35,0x575757)
 for(let j=0;j<6;j++)slab(7.5,2.816,2.37+j*.049,6.8,.02,.018,0x313539)
 for(let x of [4.6,5.1,7.7,8.2,10.1])slab(x,2.801,2.5,.13,.036,.135,0xfff8d2,true)
 slab(2.82,1.42,4.94,1.28,2.84,.08,0xbdbab6)
 for(let [i,msg] of ['14    展厅与办公室','11–13    教师办公室','8–10    研究实验室','3–7    教室与学习区','2    2A  /  2B  /  202','1    大堂  /  1A  /  1B'].entries())
 label(g,msg,2.82,2.02-i*.181,4.887,1.14,.132,true,i===3?0x994729:0x4e5557)
 label(g,'← 电梯    '+(f+1)+'F    楼梯 →',occupied(f)?-2.58:-5,1.5,4.87,2.46,.31,true)
 }else label(g,'←  电梯      '+(f+1)+'F      楼梯  →',-4,1.65,4.88,3.8,.42,true)
 slab(.35,1.5,-.1,12.7,3,.2,wall)
 slab(.35,.08,.02,12.7,.16,.04,ink)
 for(let x=-5.7;x<6.5;x+=.9)slab(x,1.5,.01,.012,3,.02,0xbfb5a6)
 label(g,'← 楼梯',-4.84,2.42,.06,1.6,.32)
 label(g,'电梯 →',5.2,2.42,.06,1.6,.32)
 if(!rooms.length)label(g,f===13?'展厅与办公室':f>=10?'教师办公室':'研究实验室',0,1.6,.05,3,.38)
 for(let {name,x,id:r} of rooms){
 slab(x,1.15,.06,1.95,2.3,.14,id===1?0x71553b:ink)
 for(let s of [-1,1]){
 slab(x+s*.455,1.1,.14,.89,2.2,.054,id===1?0xcda77a:0xad7750)
 slab(x+s*.45,1.49,.18,.46,.87,.035,0x344c52)
 slab(x+s*.105,1,.22,.035,.52,.063,brass)
 }
 label(g,name+(r===2?'  阶梯教室':r===1?'  普通教室':''),x,2.52,.15,2.37,.34)
 }
 // Two nine-riser flights with a shared half landing.
 slab(-10.5,1.5,-.06,1,3,.12,wall)
 slab(-8,1.5,-4.53,4,3,.12,wall)
 for(let s of [-1,1])slab(-8+s*2,1.5,-2.25,.1,3,4.5,wall)
 if(!f)slab(-8,-.06,-2.25,4,.12,4.5,0xb7baae)
 if(f<max-1){
 slab(-8,1.41,-3.6,4,.18,1.8,0xbdbab2)
 label(g,(f+1)+'F   ↗   '+(f+2)+'F',-8,3,-4.45,2,.48)
 slab(-8,4.16,-3.54,3,.04,.16,0xfff6da,true)
 for(let side of [-1,1]){
 for(let i=0;i<9;i++){
 let y=side<0?(i+1)/6:3-i/6,z=-.15-.3*i
 slab(-8+side,y-.113,z,1.99,.226,.3,0xaaa79f)
 slab(-8+side,y+.004,z-side*.119,1.95,.009,.035,brass)
 if(i%2===0)slab(-8+.08*side,y+.45,z,.037,.91,.04,ink)
 }
 for(let x of [-8+side*.08,-8+side*1.89])slab(x,2.23+side*.75+.25,-1.35,.055,.067,3.09,ink).rotation.x=-side*Math.atan(1/1.8)
 }
 }
 if(f===0)slab(-7,.52,0,1.94,1.04,.06,ink)
 if(f===max-1){slab(-9,1.4,0,2,2.8,.08,wall);slab(0,2.95,0,22,.1,10,wall)}
 label(g,f===max-1?'下降 ↓':f?'↑ 上行      下行 ↓':'↑ 上行',-8,2.57,.08,3.65,.31)
 // Landing doors are interlocked with the moving car.
 slab(9.99,1.5,-.1,2.04,3,.2,wall)
 slab(6.84,1.5,-.1,.36,3,.2,wall)
 slab(8,2.67,-.1,2,.66,.2,ink)
 label(g,(f+1)+' F',8,2.61,.015,1,.28)
 slab(9.33,1.28,.225,.24,.45,.08,ink)
 slab(9.33,1.28,.276,.11,.11,.02,0xffd676,true)
 doors.push([-1,1].map(s=>slab(8+s*.5,1.17,-.07,.984,2.34,.08,steel)))
 }
 const car=new T.Group();scene.add(car)
 box(car,8,-.04,-1.27,2.8,.08,2.54,0x62666b)
 box(car,8,2.5,-1.27,2.8,.1,2.54,0xfff9e9,true)
 box(car,8,1.25,-2.55,2.8,2.5,.1,steel)
 for(let s of [-1,1]){
 box(car,8+1.39*s,1.25,-1.27,.1,2.5,2.54,steel)
 box(car,8+1.29*s,.9,-1.38,.07,.07,2.1,brass)
 }
 box(car,8,1.39,-2.46,1.1,1.87,.08,0x203538)
 for(let i=0;i<max;i++){
 let x=8+((i%3)-1)*.285,y=.91+Math.floor(i/3)*.245
 buttons.push(label(car,String(i+1),x,y,-2.4,.227,.192,false,0x526568))
 }
 label(car,id===1?'CDS-1':'五号楼',8,2.15,-2.4,.91,.19)
 const readouts=[]
 for(let i=0;i<max;i++)readouts.push(label(car,'◆  '+(i+1)+' F',8,.59,-2.399,.67,.19,false,0x123837))
 let marker=box(car,8,1,-2.41,.258,.221,.01,0xffba45,true)
 let ray=new T.Raycaster()
 b.inCar=p=>p.z<0&&p.x>6
 b.ready=()=>b.open>=.99&&b.f===b.car
 b.press=i=>{
 if(i<0||i>=max||!b.ready())return
 b.selected=i;b.dest=i;b.called=true
 }
 b.click=(cam,x,y)=>{
 ray.setFromCamera({x,y},cam)
 let hit=ray.intersectObjects(buttons)[0]
 if(hit)b.press(buttons.indexOf(hit.object))
 }
 b.call=()=>{if(b.car===b.dest){b.dest=b.f;b.called=true}}
 b.tick=(p,dt)=>{
 const aboard=b.inCar(p)
 if(b.car!==b.dest){
 if(aboard){p.x=T.MathUtils.clamp(p.x,7.32,8.68);p.z=Math.min(-.72,p.z)}
 if(b.open>0)b.open=Math.max(0,b.open-dt*1.3)
 else {
 let diff=b.dest-b.car
 b.car+=Math.sign(diff)*Math.min(Math.abs(diff),dt*Math.min(1.38,.31+Math.abs(diff)*2))
 if(Math.abs(b.car-b.dest)<.001)b.car=b.dest
 }
 }else if(b.called)b.open=Math.min(1,b.open+dt*1.3)
 car.position.y=b.car*3
 readouts.forEach((m,i)=>m.visible=i===Math.round(b.car))
 if(aboard){p.y=car.position.y;b.f=Math.round(b.car)}
 marker.position.copy(buttons[b.selected].position);marker.position.z-=.01
 levels.forEach(({g},i)=>{
 g.visible=Math.abs(i-b.f)<=1
 doors[i].forEach((m,j)=>m.position.x=8+(2*j-1)*(.5+(b.car===i?b.open:0)))
 })
 if(wing){
 wing.g.visible=occupied(b.f);wing.g.position.y=b.f*3
 }
 lamp.intensity=aboard?4:b.flight!==null?7:10
 lamp.position.set(p.x,aboard||b.flight!==null?p.y+2.47:b.f*3+2.44,p.z<0||p.z>4.7?p.z:2.3)
 }
 b.walk=(p,x,z)=>{
 if(Math.abs(x)>10.65)return
 if(z>4.67&&(!occupied(b.f)||!wing.allowed(x,z)))return
 if(b.inCar(p)){
 if(!b.ready()||x<7.21||x>8.79||z< -.96)return
 }else if(z<0&&x>6){
 if(!b.ready()||Math.abs(x-8)>.78)return
 b.selected=(b.f+1)%max
 }else if(z<0){
 if(x< -9.77||x> -6.23||z< -4.22||z> -2.92&&Math.abs(x+8)<.26)return
 if(b.flight===null){
 let lower=b.f-(x> -8?1:0)
 if(lower<0||lower>=max-1)return
 b.flight=lower
 }
 const step=Math.min(9,Math.ceil(-z/.3))
 p.y=3*b.flight+(x< -8?step:18-step)/6
 b.f=Math.round(p.y/3)
 }else if(b.flight!==null){
 b.f=b.flight+(x> -8?1:0);p.y=b.f*3;b.flight=null
 }
 p.x=x;p.z=z
 }
 return b
}

// ---------------------------------------------------------------------------
// CDS-1 (Building 4). The main door moved to the south face, so the ground
// floor is rebuilt as a double-height atrium: white marble, the giant keyboard
// wall and grand stair on the right, the large LED wall and a small 1A lecture
// room door on the left, face-recognition gates ahead, and eight silver lifts
// (four on each side of the lift corridor) beyond them. Upper floors keep the
// classroom/signage system, with stairs and the lift now both on the right.
// ---------------------------------------------------------------------------
function buildingCDS1(sign){
 const scene=new T.Scene(),max=14,levels=[],pi=Math.PI,L=groundLayout
 const b={id:1,scene,f:0,flight:null,car:0,dest:0,open:0,called:false,selected:1,levels,max,arrivalYaw:undefined}
 const occupied=f=>f>=1&&f<=6
 const trim=0xb5b5b3,ink=0x124543,brass=0xc5a273
 scene.background=new T.Color(0xc7e2f2)
 b.ambient=new T.HemisphereLight(0xfffaf4,0xc1d1e2,1.85);scene.add(b.ambient)

 const matCache=new Map()
 function M(c,shin=18,spec=0x333333){
  const k='p'+c+'_'+shin+'_'+spec
  if(!matCache.has(k))matCache.set(k,new T.MeshPhongMaterial({color:c,shininess:shin,specular:spec}))
  return matCache.get(k)
 }
 function B(c){const k='b'+c;if(!matCache.has(k))matCache.set(k,new T.MeshBasicMaterial({color:c}));return matCache.get(k)}
 function box(g,x,y,z,w,h,d,c,lit=false){
  const m=new T.Mesh(cube,lit?B(c):M(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=!lit;return m
 }
 function label(g,msg,x,y,z,w,h,back=false,c=ink){return sign(msg,x,y,z,w,h,c,'#fff8e6',back?pi:0,g)}
 function plane(g,cv,x,y,z,w,h,ry=0,matOpts={}){
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,...matOpts}))
  m.position.set(x,y,z);m.rotation.y=ry;g.add(m);return m
 }
 const glassMat=new T.MeshPhongMaterial({color:0xb9dbe6,transparent:true,opacity:.28,shininess:120,specular:0xffffff,depthWrite:false})
 function glass(g,x,y,z,w,h,d){const m=new T.Mesh(cube,glassMat);g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m}
 function tube(g,points,radius,color,segments=48){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  const m=new T.Mesh(new T.TubeGeometry(curve,segments,radius,8,false),B(color));g.add(m);return m
 }
 const ivory=0xe9e4d8,ivoryLight=0xf3f0e8,stone=0xd9d5ca,bronze=0xa98557,warmWood=0x9a7b58,walnut=0x6f5038
 const silver=0xc4c9cb,steelGrey=0xaab2b4,darkSteel=0x4b555a,deepGreen=0x123f3a

 // ---- canvas textures -----------------------------------------------------
 function marbleCanvas(){
  const cv=document.createElement('canvas');cv.width=cv.height=512;const c=cv.getContext('2d')
  c.fillStyle='#f5f2ec';c.fillRect(0,0,512,512)
  let s=91;const rnd=()=>(s=s*16807%2147483647)/2147483647
  for(let i=0;i<34;i++){c.globalAlpha=.04+rnd()*.06;c.fillStyle=i%2?'#d4cdc0':'#fcfaf6';c.beginPath();c.ellipse(rnd()*512,rnd()*512,45+rnd()*125,15+rnd()*45,rnd()*pi,0,pi*2);c.fill()}
  for(let i=0;i<34;i++){
   c.globalAlpha=.06+rnd()*.13;c.strokeStyle=['#9c9588','#b4a78f','#959ea1','#c3b69d'][i%4];c.lineWidth=.6+rnd()*1.7;c.beginPath()
   let x=rnd()*512,y=rnd()*512;c.moveTo(x,y)
   for(let j=0;j<9;j++){const nx=x+(rnd()-.35)*95,ny=y+(rnd()-.5)*80;c.quadraticCurveTo(x+(rnd()-.5)*60,y+(rnd()-.5)*60,nx,ny);x=nx;y=ny}
   c.stroke()
  }
  for(let i=0;i<900;i++){c.globalAlpha=.035;c.fillStyle=i%3?'#8b877f':'#ffffff';c.fillRect(rnd()*512,rnd()*512,1+rnd()*2,1)}
  c.globalAlpha=1;c.strokeStyle='#d1cbbf';c.lineWidth=2.4
  for(let i=0;i<=2;i++){c.beginPath();c.moveTo(i*256,0);c.lineTo(i*256,512);c.moveTo(0,i*256);c.lineTo(512,i*256);c.stroke()}
  return cv
 }
 function keyboardCanvas(){
  const cv=document.createElement('canvas');cv.width=1792;cv.height=896;const c=cv.getContext('2d')
  const bg=c.createLinearGradient(0,0,1792,896);bg.addColorStop(0,'#385672');bg.addColorStop(.5,'#507392');bg.addColorStop(1,'#36536f')
  c.fillStyle=bg;c.fillRect(0,0,1792,896)
  c.strokeStyle='#f1e8d2';c.lineWidth=18;c.strokeRect(16,16,1760,864)
  c.strokeStyle='#9ab7ce';c.lineWidth=4;c.strokeRect(32,32,1728,832)
  const rows=[
   [['1',1,'ivory'],['2',1,'ivory'],['3',1,'ivory'],['4',1,'ivory'],['5',1,'amber'],['6',1,'ivory'],['7',1,'ivory'],['8',1,'ivory'],['9',1,'ivory'],['0',1,'ivory'],['-',1,'ivory'],['=',1,'ivory'],['⌫',2.1,'navy']],
   [['Tab',1.7,'navy'],['Q',1,'ivory'],['W',1,'ivory'],['E',1,'amber'],['R',1,'ivory'],['T',1,'ivory'],['Y',1,'ivory'],['U',1,'ivory'],['I',1,'amber'],['O',1,'ivory'],['P',1,'ivory'],['[',1,'ivory'],[']',1,'ivory'],['\\',1,'ivory']],
   [['Caps',1.9,'navy'],['A',1,'ivory'],['S',1,'amber'],['D',1,'ivory'],['F',1,'ivory'],['G',1,'ivory'],['H',1,'ivory'],['J',1,'ivory'],['K',1,'ivory'],['L',1,'ivory'],[';',1,'ivory'],["'",1,'ivory'],['Enter',2.2,'blue']],
   [['Shift',2.3,'navy'],['Z',1,'ivory'],['X',1,'ivory'],['C',1,'amber'],['V',1,'ivory'],['B',1,'ivory'],['N',1,'ivory'],['M',1,'ivory'],[',',1,'ivory'],['.',1,'ivory'],['/',1,'ivory'],['↑',1,'amber'],['Shift',2.0,'navy'],['HKU',1.4,'navy']],
   [['Ctrl',1.5,'navy'],['Opt',1.5,'navy'],['Space',5.3,'ivory'],['HKU',1.6,'navy'],['←',1,'navy'],['↓',1,'navy'],['→',1,'navy'],['↑',1,'navy']]
  ]
  const colors={ivory:['#f5efe0','#e5dcc6','#2b3138'],amber:['#edcf9a','#dcb775','#2b3138'],navy:['#263d54','#182b3e','#f7efdf'],blue:['#3c7dcc','#2b5fa1','#fff8e8']}
  const ys=[110,275,440,605,770],r=47
  for(let ri=0;ri<rows.length;ri++){
   const row=rows[ri],total=row.reduce((a,k)=>a+k[1],0),gap=12,avail=1640,unit=(avail-(row.length-1)*gap)/total
   let x0=76
   for(const [txt,w,style] of row){
    const wpx=w*unit,cx=x0+wpx/2,cy=ys[ri],[col,top,inkc]=colors[style]
    c.save();c.shadowColor='#08182799';c.shadowBlur=14;c.shadowOffsetY=8
    const grd=c.createLinearGradient(0,cy-r,0,cy+r);grd.addColorStop(0,top);grd.addColorStop(1,col)
    c.fillStyle=grd;c.strokeStyle='#ffffff90';c.lineWidth=3
    if(w<=1.02){
     c.beginPath();c.arc(cx,cy,r,0,pi*2);c.fill();c.stroke()
     c.shadowColor='transparent';c.strokeStyle='#ffffff70';c.lineWidth=2;c.beginPath();c.arc(cx,cy,r-8,pi*1.05,pi*1.7);c.stroke()
    }else{
     const hh=92,rr=28;c.beginPath();c.roundRect(cx-wpx/2,cy-hh/2,wpx,hh,rr);c.fill();c.stroke()
     c.shadowColor='transparent';c.strokeStyle='#ffffff70';c.lineWidth=2;c.beginPath();c.roundRect(cx-wpx/2+6,cy-hh/2+6,wpx-12,hh-12,rr-5);c.stroke()
    }
    c.restore()
    c.fillStyle=inkc;c.textAlign='center';c.textBaseline='middle'
    const fs=Math.min(58,Math.max(32,Math.min(wpx*.62,80)));c.font='800 '+fs+'px system-ui'
    c.fillText(txt,cx,cy+2)
    x0+=wpx+gap
   }
  }
  return cv
 }
 function screenCanvas(){
  const cv=document.createElement('canvas');cv.width=1280;cv.height=720;const c=cv.getContext('2d')
  const bg=c.createLinearGradient(0,0,1280,720);bg.addColorStop(0,'#081d33');bg.addColorStop(.55,'#0d3550');bg.addColorStop(1,'#071b2c')
  c.fillStyle=bg;c.fillRect(0,0,1280,720)
  c.strokeStyle='#3b7a9d26';c.lineWidth=1
  for(let x=0;x<1280;x+=64){c.beginPath();c.moveTo(x,0);c.lineTo(x,720);c.stroke()}
  for(let y=0;y<720;y+=64){c.beginPath();c.moveTo(0,y);c.lineTo(1280,y);c.stroke()}
  const nodes=[[900,170],[1035,265],[830,350],[1110,390],[950,500],[1160,535],[760,565],[1050,630],[1235,180]]
  c.strokeStyle='#5ee1ff66';c.lineWidth=2
  for(const [a,d] of [[0,1],[0,2],[0,3],[1,3],[1,4],[2,4],[3,5],[4,5],[4,6],[5,7],[7,8],[2,6]]){
   c.beginPath();c.moveTo(...nodes[a]);c.lineTo(...nodes[d]);c.stroke()
  }
  for(const [i,[x,y]] of nodes.entries()){
   c.fillStyle=i%3===0?'#ffd27f':'#63d5ff';c.beginPath();c.arc(x,y,10+(i%3)*4,0,pi*2);c.fill()
   c.strokeStyle='#63d5ff55';c.lineWidth=2;c.beginPath();c.arc(x,y,25+(i%2)*10,0,pi*2);c.stroke()
  }
  c.fillStyle='#7fe2ff';c.font='700 30px system-ui';c.fillText('HKU · CDS',68,100)
  c.fillStyle='#fff8e8';c.font='900 154px system-ui';c.fillText('CDS-1',62,296)
  c.fillStyle='#ffd27f';c.font='800 48px system-ui';c.fillText('WELCOME TO THE ATRIUM',68,374)
  c.fillStyle='#cfe7f2';c.font='500 31px system-ui';c.fillText('COMPUTING  ·  DATA  ·  AI',70,434)
  c.fillStyle='#7fe2ff';c.font='600 30px system-ui';c.fillText('大屏 · 张江基地欢迎你',70,492)
  c.fillStyle='#0c2c44';c.fillRect(0,620,1280,100)
  c.fillStyle='#ffd27f';c.font='700 27px system-ui';c.fillText('SEMESTER 1 · 2026   /   CDS-1 LOBBY   /   LECTURE 1A →',58,680)
  return cv
 }
 function tallCanvas(){
  const cv=document.createElement('canvas');cv.width=512;cv.height=1024;const c=cv.getContext('2d')
  const bg=c.createLinearGradient(0,0,512,1024);bg.addColorStop(0,'#0a5a7d');bg.addColorStop(.5,'#0c7f96');bg.addColorStop(1,'#093d5d')
  c.fillStyle=bg;c.fillRect(0,0,512,1024)
  c.strokeStyle='#a9efff33';c.lineWidth=2
  for(let r=70;r<560;r+=70){c.beginPath();c.arc(256,300,r,0,pi*2);c.stroke()}
  for(let i=0;i<16;i++){const a=i*pi/8;c.beginPath();c.moveTo(256,300);c.lineTo(256+Math.cos(a)*500,300+Math.sin(a)*500);c.stroke()}
  c.fillStyle='#fff8e8';c.textAlign='center';c.font='900 170px system-ui';c.fillText('CDS',256,350)
  c.fillStyle='#ffd27f';c.font='800 27px system-ui';c.fillText('COMPUTING & DATA SCIENCE',256,430)
  c.fillStyle='#d7f7ff';c.font='600 34px system-ui';c.fillText('WELCOME',256,520)
  c.fillStyle='#07334d';c.fillRect(0,800,512,224)
  c.fillStyle='#fff8e8';c.font='800 50px system-ui';c.fillText('电梯厅',256,876)
  c.fillStyle='#9fe6f5';c.font='700 30px system-ui';c.fillText('LIFT LOBBY · 4 + 4',256,928)
  c.fillStyle='#ffd27f';c.font='600 24px system-ui';c.fillText('HKU · CDS-1',256,978)
  return cv
 }
 function faceCanvas(ok){
  const cv=document.createElement('canvas');cv.width=256;cv.height=320;const c=cv.getContext('2d')
  c.fillStyle=ok?'#0e3b30':'#102b35';c.fillRect(0,0,256,320)
  c.strokeStyle=ok?'#59e4aa':'#4db8d8';c.lineWidth=8;c.strokeRect(8,8,240,304)
  c.lineWidth=5
  for(const [x,y,dx,dy] of [[28,28,1,1],[228,28,-1,1],[28,292,1,-1],[228,292,-1,-1]]){
   c.beginPath();c.moveTo(x+dx*26,y);c.lineTo(x,y);c.lineTo(x,y+dy*26);c.stroke()
  }
  c.fillStyle=ok?'#b6f3d8':'#78b4c2'
  c.beginPath();c.ellipse(128,140,46,56,0,0,pi*2);c.fill()
  c.beginPath();c.ellipse(128,266,92,70,0,pi,pi*2);c.fill()
  c.strokeStyle=ok?'#59e4aa':'#7fe2ff';c.lineWidth=4;c.beginPath();c.moveTo(42,162);c.lineTo(214,162);c.stroke()
  if(ok){
   c.strokeStyle='#59e4aa';c.lineWidth=12;c.lineCap='round';c.beginPath();c.moveTo(94,146);c.lineTo(120,174);c.lineTo(172,112);c.stroke()
  }
  c.fillStyle=ok?'#59e4aa':'#a6e4f2';c.textAlign='center';c.font='800 28px system-ui';c.fillText(ok?'验证通过':'人脸识别',128,282)
  c.font='700 17px system-ui';c.fillText(ok?'FACE ID PASS':'FACE ID · SCAN',128,306)
  return cv
 }

 // ---- shared car, shafts and doors ---------------------------------------
 const carPivot=new T.Group();scene.add(carPivot)
 const lamp=new T.PointLight(0xfff0d6,0,12);scene.add(lamp)
 let carButtons=[],carReadouts=[],carMarker,carFloor=0
 const landing=new Map()
 let faceMat,faceIdle,faceOk,gateLeds=[]
 const shaftFor=f=>f===0?L.lift.ground:L.lift.upper
 function buildCar(){
  const g=carPivot
  const C={steel:0xb9c2c4,trim:0x3c4649,floor:0x5e6468,lamp:0xfff9e9,rail:0x8f979a,panel:0x1b2d33}
  box(g,1.27,-.04,0,2.54,.08,2.8,C.floor)
  box(g,1.27,2.5,0,2.54,.1,2.8,C.lamp,true)
  box(g,2.58,1.25,0,.1,2.5,2.8,C.steel)
  for(const s of [-1,1]){
   box(g,1.27,1.25,s*1.44,2.54,2.5,.1,C.steel)
   box(g,1.27,1.02,s*1.36,2.0,.05,.055,C.rail)
   box(g,1.27,.07,s*1.38,2.2,.12,.035,C.trim)
   box(g,1.27,2.42,s*1.33,2.1,.04,.07,C.lamp,true)
  }
  // Front wall returns either side of the 1.7 m doorway.
  for(const s of [-1,1])box(g,.06,1.25,s*1.12,.1,2.5,.55,C.steel)
  box(g,.06,2.48,0,.1,.12,1.7,C.steel)
  // Back wall control panel.
  box(g,2.53,1.43,0,.035,1.46,1.62,C.panel)
  box(g,2.5,2.33,0,.05,.32,1.4,deepGreen)
  sign('CDS-1',2.465,2.33,0,1.2,.25,null,'#fff8e6',-pi/2,g)
  for(let i=0;i<max;i++){
   const col=i%3,row=Math.floor(i/3),z=(col-1)*.49,y=1.82-row*.245
   const m=sign(String(i+1),2.45,y,z,.34,.205,0x143b39,'#fff8e6',-pi/2,g)
   m.userData.floor=i;carButtons.push(m)
  }
  for(let i=0;i<max;i++){
   const m=sign('◆  '+(i+1)+'  F',2.45,2.07,0,.95,.22,0x0d3034,'#9ff3df',-pi/2,g)
   m.visible=false;carReadouts.push(m)
  }
  carMarker=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xffcf6b}))
  carMarker.rotation.y=-pi/2;carMarker.position.set(2.468,1.82,-.49);carMarker.scale.set(.4,.245,1);g.add(carMarker)
  // A small wall clock / level display above the doors.
  box(g,1.2,2.32,1.34,.5,.24,.045,C.panel)
  sign('↑',1.2,2.32,1.31,.22,.2,null,'#8ff0d2',-pi/2,g)
  carPivot.position.set(L.lift.ground.x,0,L.lift.ground.z)
 }
 buildCar()
 b.carButtons=carButtons

 function liftFrame(g,side,zc,active=false,upper=false,floorNo=1){
  // Ground: wall faces at x=+-5.6, corridor inside. Upper: wall face x=17.
  // Frames stand ~0.18 m proud of the wall; doors sit just behind them.
  const gw=L.corridor.x1
  const frameX=upper?16.82:side*(gw-.18),doorX=upper?16.90:side*(gw-.08)
  for(const s of [-1,1])box(g,frameX,1.38,zc+s*.95,.13,2.76,.2,0xaeb6b8)
  box(g,frameX,2.78,zc,.13,.22,2.1,0xaeb6b8)
  box(g,frameX+.01,1.25,zc-.94,.12,.09,1.86,0x7c8487)
  box(g,frameX+.01,1.25,zc+.94,.12,.09,1.86,0x7c8487)
  box(g,frameX,.035,zc,.16,.07,1.86,0x3c4245)
  if(!active){
   for(const s of [-1,1])box(g,doorX,1.33,zc+s*.425,.07,2.64,.845,0xc6cbcc)
   box(g,doorX-side*.015,1.33,zc,.045,2.64,.05,0x4c5458)
   box(g,doorX-side*.04,1.33,zc,.02,2.64,.035,0xe6eaea)
   for(const s of [-1,1])box(g,doorX-side*.05,1.06,zc+s*.6,.02,.05,.42,0xdfe3e3)
   for(let r=0;r<2;r++)for(const s of [-1,1])box(g,doorX-side*.055,1.62-r*.21,zc+s*.085,.025,.1,.1,0xc7463a)
   box(g,doorX-side*.055,2.42,zc,.025,.035,.9,0x7d8587)
  }
  // Floor indicator and call plate, always on the corridor side of the frame.
  const indX=upper?16.74:side*(gw-.26),indRot=upper||side>0?-pi/2:pi/2
  box(g,indX+(upper?.06:side*.06),2.87,zc,.1,.26,.86,0x152b31)
  sign(String(floorNo),indX,2.87,zc,.24,.25,0x0e3032,'#b9f5e5',indRot,g)
  const callX=upper?16.74:side*(gw-.26)
  box(g,callX,1.24,zc+1.18,.09,.44,.17,0xa8b0b2)
  const led=new T.Mesh(cube,new T.MeshBasicMaterial({color:0xffcf6b}))
  led.position.set(callX+(upper?-side*.055:-side*.055),1.32,zc+1.18);led.scale.set(.03,.09,.09);g.add(led)
  box(g,callX+(upper?-side*.04:-side*.04),1.12,zc+1.18,.03,.05,.12,0x6e777a)
 }
 function addLandingDoors(f,side,zc,upper){
  const g=levels[f].g,x=upper?16.90:L.corridor.x1-.08
  const leaves=[-1,1].map(s=>box(g,x,1.33,zc+s*.425,.07,2.64,.845,0xc6cbcc))
  // Shallow highlights and the red door decals sit on the corridor face.
  for(const s of [-1,1]){
   box(g,x-.04,1.33,zc+s*.425,.02,2.58,.82,0xe8ebeb)
   box(g,x-.045,2.45,zc+s*.425,.025,.035,.82,0x7d8587)
  }
  for(let r=0;r<2;r++)for(const s of [-1,1])box(g,x-.05,1.62-r*.21,zc+s*.085,.025,.1,.1,0xc7463a)
  landing.set(f,{side,zc,upper,leaves})
 }

 // ---- ground floor --------------------------------------------------------
 const g0=new T.Group();scene.add(g0);g0.position.y=0
 levels.push({g:g0,rooms:L.rooms.map(r=>({name:r.name,x:r.x,z:r.z,id:r.id}))})
 {
  const W=groundLayout.outer,C=groundLayout.corridor,S=groundLayout.stair
  // White marble floor with a dark runner from the doors to the gates.
  const floorTex=new T.CanvasTexture(marbleCanvas());floorTex.colorSpace=T.SRGBColorSpace;floorTex.wrapS=floorTex.wrapT=T.RepeatWrapping;floorTex.repeat.set(13,8);floorTex.anisotropy=8
  const floorMat=new T.MeshPhongMaterial({map:floorTex,shininess:88,specular:0x8b8b8b})
  const floor=new T.Mesh(new T.PlaneGeometry(30.4,19.4),floorMat);floor.rotation.x=-pi/2;floor.position.set(0,.004,9.1);floor.receiveShadow=true;g0.add(floor)
  box(g0,0,.013,13.7,1.72,.008,8.1,0x484c4f)
  for(const s of [-1,1])box(g0,s*.9,.016,13.7,.045,.006,8.1,0xb99c65)
  for(const s of [-1,1])box(g0,s*14.9,.018,13.45,.06,.012,10.0,0xb99c65)
  box(g0,0,.018,8.72,29.5,.012,.06,0xb99c65)
  // Shell walls: lobby side and gate wall.
  box(g0,-15.06,5.75,13.45,.24,11.5,10.1,ivory)
  box(g0,15.06,5.75,13.45,.24,11.5,10.1,ivory)
  for(const s of [-1,1])box(g0,s*14.86,.09,13.45,.1,.18,10.0,walnut)
  // Gate wall (z=8.4) with a 7.2 m opening to the lift corridor.
  box(g0,-9.3,5.75,8.4,11.4,11.5,.26,ivory)
  box(g0,9.3,5.75,8.4,11.4,11.5,.26,ivory)
  box(g0,0,8.325,8.4,7.2,6.35,.26,ivory)
  for(const s of [-1,1])box(g0,s*3.5,2.65,8.42,.36,5.3,.52,silver)
  box(g0,0,5.32,8.42,7.36,.36,.54,silver)
  for(const s of [-1,1])box(g0,s*3.27,2.66,8.68,.055,4.95,.06,0xffe5b8,true)
  box(g0,0,5.08,8.68,6.4,.055,.06,0xffe5b8,true)
  // Vertical timber fins on the gate wall flanks.
  for(let x=-14.3;x<=-4.2;x+=.46)box(g0,x,2.62,8.56,.075,4.9,.1,warmWood)
  for(let x=6.2;x<=8.5;x+=.46)box(g0,x,2.62,8.56,.075,4.9,.1,warmWood)
  for(let x=11.7;x<=14.3;x+=.46)box(g0,x,2.62,8.56,.075,4.9,.1,warmWood)
  for(let x=-14.3;x<=-4.2;x+=.92)box(g0,x,8.7,8.56,.06,2.2,.09,warmWood)
  for(let x=6.2;x<=14.3;x+=.92)box(g0,x,8.7,8.56,.06,2.2,.09,warmWood)
  // CDS-1 identity panel above the gate portal.
  box(g0,0,7.5,8.565,6.6,2.95,.12,0x10453e)
  for(const y of [6.0,9.0])box(g0,0,y,8.64,6.74,.055,.055,0xe2c184)
  for(const s of [-1,1])box(g0,s*3.34,7.5,8.64,.055,3.06,.055,0xe2c184)
  sign('CDS-1',0,7.73,8.67,4.2,1.1,null,'#fff8e6',0,g0)
  sign('大堂 · LOBBY',0,6.42,8.67,2.65,.4,null,'#e3cf9f',0,g0)
  box(g0,0,5.72,8.59,3.55,.56,.14,0x173c38)
  sign('刷脸门禁 · FACE ID',0,5.72,8.69,3.15,.4,null,'#ffe6b2',0,g0)
  // Stair landing and a 2F doorway set into the right flank of the gate wall.
  {
   const lz=(8.52+S.zTop)/2,ld=S.zTop-8.52,lc=S.cx
   box(g0,lc,2.94,lz,S.x1-S.x0,.12,ld,ivory)
   box(g0,lc,1.47,lz,S.x1-S.x0,2.94,ld,ivory)
   for(const x of [lc-1.42,lc+1.42])box(g0,x,4.35,8.58,.23,2.7,.34,silver)
   box(g0,lc,5.75,8.58,3.3,.23,.34,silver)
   box(g0,lc,4.35,8.55,2.86,2.46,.1,0x1e2b30)
   box(g0,lc,5.22,8.62,2.78,.16,.08,0xffe0aa,true)
   box(g0,lc,6.02,8.62,3.1,.5,.14,0x143b39)
   sign('2F ↑  教室与共享区',lc,6.02,8.72,2.85,.37,null,'#fff8e6',0,g0)
  }
  // Timber cladding on the solid stair block.
  for(let z=8.72;z<=9.58;z+=.3)box(g0,S.x0-.08,1.46,z,.08,2.9,.09,warmWood)
  box(g0,S.x0-.13,.12,(8.52+S.zTop)/2,.12,.24,S.zTop-8.4,walnut)
  // West wall: LED wall, 1A door and fluted stone panels.
  for(let z=8.62;z<=10.32;z+=.32)box(g0,-14.92,2.6,z,.08,4.9,.075,warmWood)
  for(let z=16.86;z<=18.36;z+=.32)box(g0,-14.92,2.6,z,.08,4.9,.075,warmWood)
  // Led screen.
  box(g0,-14.82,3.45,13.65,.16,4.2,6.7,0x161c20)
  for(const y of [1.32,5.58])box(g0,-14.72,y,13.65,.06,.07,6.46,bronze)
  for(const z of [10.36,16.94])box(g0,-14.72,3.45,z,.06,4.26,.07,bronze)
  plane(g0,screenCanvas(),-14.70,3.45,13.65,6.3,3.9,pi/2)
  // Small door to the right of the screen: 1A Lecture Room.
  {
   const zc=9.45
   box(g0,-14.86,1.34,zc,.16,2.68,1.56,walnut)
   box(g0,-14.76,1.25,zc,.1,2.38,1.27,0x6d4a32)
   box(g0,-14.68,1.64,zc-.25,.03,1.04,.34,0x243c43)
   box(g0,-14.68,1.64,zc+.25,.03,1.04,.34,0x243c43)
   box(g0,-14.66,1.04,zc+.48,.05,.5,.05,0xd9b67a)
   box(g0,-14.66,1.26,zc+.48,.055,.07,.16,0xd9b67a)
   box(g0,-14.74,2.82,zc,.1,.52,2.22,0x143b39)
   sign('1A · LECTURE',-14.66,2.82,zc,1.9,.36,null,'#fff8e6',pi/2,g0)
   box(g0,-14.75,2.5,zc,0.08,.05,.9,0xffe2ae,true)
   box(g0,-14.7,2.34,zc,.08,.1,.1,0x7ff0b6,true)
  }
  // West wall tall fins above the screen.
  for(let z=10.7;z<=16.7;z+=.9)box(g0,-14.92,8.6,z,.08,3.2,.07,warmWood)
  // South entrance wall: glass portal, two side room doors and a tall glazed band.
  {
   const z=18.5
   for(const [x,w] of [[-12.15,5.7],[-5.2,5.0],[5.2,5.0],[12.15,5.7]])box(g0,x,3.05,z,w,6.1,.24,ivory)
   for(const [x,w] of [[-8.5,1.6],[8.5,1.6]])box(g0,x,4.35,z,w,3.5,.24,ivory)
   box(g0,0,5.35,z,5.4,1.5,.24,ivory)
   for(const s of [-1,1])box(g0,s*12.5,8.8,z,5.0,5.4,.24,ivory)
   box(g0,0,11.32,z,30.2,.36,.26,ivory)
   // Tall glazing band above the doors.
   glass(g0,0,8.55,z,19.9,5.0,.1)
   for(let x=-9.95;x<=10.05;x+=1.2)box(g0,x,8.55,z-.07,.075,5.1,.14,silver)
   box(g0,0,8.55,z-.06,20.0,.11,.16,silver)
   box(g0,0,6.14,z-.07,20.0,.14,.18,silver)
   // Entrance portal: silver frame, sidelights and glass double doors.
   for(const s of [-1,1])box(g0,s*2.78,2.4,z-.02,.34,4.8,.42,silver)
   box(g0,0,4.76,z-.02,5.9,.34,.44,silver)
   box(g0,0,1.8,z-.14,.035,3.45,.06,0x2f3b3d)
   for(const s of [-1,1]){
    glass(g0,s*1.98,1.8,z-.1,1.02,3.5,.08)
    glass(g0,s*.68,1.78,z-.1,1.28,3.45,.08)
    box(g0,s*1.4,1.8,z-.14,.07,3.55,.12,silver)
    box(g0,s*.09,1.28,z-.2,.055,1.25,.065,0xd9b77a)
    box(g0,s*.17,1.28,z-.22,.045,1.12,.055,0xd9b77a)
   }
   box(g0,0,3.53,z-.08,5.4,.11,.16,silver)
   box(g0,0,4.48,z-.22,3.1,.52,.12,0x143b39)
   sign('出口 EXIT',0,4.48,z-.29,2.5,.36,null,'#dff5e6',pi,g0)
   box(g0,0,.028,z-.45,3.1,.03,1.2,0x3e4244)
   // 展厅 and 1B doors on the inside face of the south wall.
   for(const [x,name] of [[-8.5,'展厅'],[8.5,'1B · LECTURE']]){
    box(g0,x,1.33,z-.16,1.7,2.68,.16,walnut)
    box(g0,x,1.25,z-.24,1.42,2.38,.1,0x6d4a32)
    box(g0,x,1.62,z-.3,.33,1.08,.035,0x243c43)
    box(g0,x+(x<0?.5:-.5),1.03,z-.32,.06,.5,.055,0xd9b77a)
    box(g0,x,2.84,z-.16,2.3,.52,.13,0x143b39)
    sign(name,x,2.84,z-.24,2.0,.36,null,'#fff8e6',pi,g0)
    box(g0,x,2.49,z-.22,.9,.05,.08,0xffe2ae,true)
   }
  }
  // Ceiling, curved LED coves and recessed downlights.
  box(g0,0,11.56,13.45,30.3,.14,10.2,ivoryLight)
  box(g0,0,11.42,18.2,29.4,.1,.12,0xffe4b6,true)
  for(const x of [-14.7,14.7])box(g0,x,11.42,13.45,.12,.1,9.8,0xffe4b6,true)
  const curveFor=(sx,sz)=>[[sx+sz*1.4,11.36,9.1],[sx-sz*.9,11.32,11.8],[sx+sz*1.1,11.32,14.8],[sx-sz*.5,11.36,18.1]]
  for(const sx of [-10.2,-4.4,4.4,10.2])for(const sz of [-1,1]){
   tube(g0,curveFor(sx,sz),.085,0x8a7f6d)
   tube(g0,curveFor(sx,sz).map(([x,y,z])=>[x,y-.095,z]),.045,0xfff2d6)
  }
  for(let x=-12;x<=12;x+=3)for(let z of [10.4,13.2,16.0])box(g0,x,11.47,z,.24,.03,.24,0xfff6e2,true)
  // Main lobby lighting. All lamps are children of this level, so they switch
  // off with the floor when the player rides to 2F.
  for(const [x,y,z,c,p,d] of [
   [0,9.4,13.4,0xfff8ef,24,30],[-8.2,8.0,12.8,0xfffaf3,12,20],[8.2,8.0,12.8,0xfffaf3,12,20],
   [0,5.6,11.0,0xfff7ed,11,18],[-12.3,4.2,13.4,0x9ddcff,7,10],[10.6,5.0,12.4,0xfff0dc,11,11]
  ]){const l=new T.PointLight(c,p,d);l.position.set(x,y,z);g0.add(l)}
  // Lift corridor (x -3.6..3.6, z 0..8.4): narrow enough that all eight
  // silver lift doors read as four on either side.
  {
   const cw=C.h
   // Left wall: full; right wall: opening for the active (right-most) lift.
   box(g0,-3.71,cw/2,4.2,.22,cw,8.4,0xdcdad4)
   for(const [z0,z1] of [[0,5.8],[7.5,8.4]])box(g0,3.71,cw/2,(z0+z1)/2,.22,cw,z1-z0,0xdcdad4)
   box(g0,3.71,4.25,6.65,.22,3.1,1.7,0xdcdad4)
   // North wall and tall LED screen.
   box(g0,0,cw/2,-.11,7.8,cw,.22,0xd7d5cf)
   box(g0,0,2.1,.02,7.0,.08,.04,0xb6b3ab)
   box(g0,0,2.9,-.02,2.82,4.64,.18,0x10181d)
   for(const x of [-1.49,1.49])box(g0,x,2.9,.07,.09,4.76,.12,0xaeb6b8)
   for(const y of [.56,5.24])box(g0,0,y,.07,3.06,.09,.12,0xaeb6b8)
   plane(g0,tallCanvas(),0,2.9,.1,2.62,4.42,0)
   box(g0,-2.45,2.7,.04,1.3,.22,.08,0x173c38)
   sign('电梯厅 · LIFT',-2.45,2.7,.1,1.2,.19,null,'#fff8e6',0,g0)
   // Side walls: panel seams and kick plates.
   for(const s of [-1,1])for(let z=.5;z<8.3;z+=1.2)if(!(s>0&&z>5.5&&z<7.8))box(g0,s*3.57,.42,z,.03,.84,.035,0x9ea5a6)
   for(const s of [-1,1])box(g0,s*3.58,.09,4.2,.035,.18,8.2,walnut)
   // Ceiling and light bars.
   box(g0,0,cw+.07,4.2,7.5,.14,8.5,ivoryLight)
   for(const z of L.lift.bays)box(g0,0,cw-.02,z,2.5,.035,.16,0xfff0d2,true)
   // Nested illuminated portals every lift bay, as on the reference lift corridor.
   for(const z of [.35,2.15,3.95,5.75,7.55]){
    for(const s of [-1,1])box(g0,s*3.37,2.59,z,.16,5.18,.2,silver)
    box(g0,0,5.2,z,6.9,.2,.2,silver)
    for(const s of [-1,1])box(g0,s*3.26,2.58,z-.11,.05,5.02,.055,0xffe6ba,true)
    box(g0,0,5.08,z-.11,6.3,.05,.055,0xffe6ba,true)
   }
   // Eight silver lift doors: four left, four right; the active one is the
   // right-hand bay nearest the gates (z=6.65).
   for(const zc of L.lift.bays){
    liftFrame(g0,-1,zc,false,false)
    if(zc!==L.lift.activeBay)liftFrame(g0,1,zc,false,false)
   }
   // Active bay frame on the right wall.
   liftFrame(g0,1,L.lift.activeBay,true,false)
   addLandingDoors(0,1,L.lift.activeBay,false)
   // Shaft enclosure behind the active bay.
   box(g0,6.24,1.45,6.65,.16,2.9,2.9,0x394246)
   for(const z of [5.2,8.1])box(g0,4.9,1.45,z,2.7,2.9,.16,0x394246)
   box(g0,4.9,.008,6.65,2.7,.016,2.86,0x444b4e)
   // Gate wall opening frame on the corridor side.
   for(const s of [-1,1])box(g0,s*3.42,2.58,8.26,.26,5.16,.24,silver)
   box(g0,0,5.17,8.26,7.1,.25,.24,silver)
   for(const [x,y,z,c,p,d] of [[0,4.75,2.0,0xfff3df,16,14],[0,4.7,6.3,0xfff2d9,14,12],[0,4.2,7.85,0xfff5e4,8,8]]){
    const l=new T.PointLight(c,p,d);l.position.set(x,y,z);g0.add(l)
   }
  }
  // Face-recognition turnstiles: four stainless pedestals, three lanes, the
  // centre lane on the door axis. Glass wings stand open; terminals scan
  // automatically when the player approaches.
  faceIdle=new T.CanvasTexture(faceCanvas(false));faceOk=new T.CanvasTexture(faceCanvas(true))
  faceIdle.colorSpace=faceOk.colorSpace=T.SRGBColorSpace
  faceMat=new T.MeshBasicMaterial({map:faceIdle})
  gateLeds=[]
  for(const px of groundLayout.gates.pedestals){
   const gz=groundLayout.gates.z
   box(g0,px,.68,gz,.28,1.28,1.28,0x9da7a9)
   box(g0,px,1.34,gz,.32,.09,1.34,0xbac2c3)
   box(g0,px,.07,gz,.32,.14,1.36,0x4d5558)
   box(g0,px,.68,gz-.16,.29,.8,.06,0x7b8487)
   // reader/terminal front, tilted toward the lobby
   const term=new T.Group();g0.add(term);term.position.set(px,1.46,gz+.42);term.rotation.x=-.22
   box(term,0,0,0,.3,.4,.09,0x1c2529)
   const scr=new T.Mesh(new T.PlaneGeometry(.26,.34),faceMat);scr.position.set(0,0,.05);term.add(scr)
   box(g0,px,1.68,gz-.36,.16,.14,.22,0x222b2f)
   box(g0,px-.04,1.68,gz-.48,.07,.07,.04,0x0d1418)
   const led=new T.Mesh(cube,new T.MeshBasicMaterial({color:0xffbf55}));led.position.set(px+.08,1.7,gz-.36);led.scale.set(.07,.05,.07);g0.add(led);gateLeds.push(led.material)
   // Open glass swing wings with steel top/bottom rails, so the lanes read as
   // turnstiles rather than free-standing kiosks.
   for(const s of [-1,1]){
    const wing=new T.Group();g0.add(wing)
    wing.position.set(px+s*.44,1.02,gz+.08);wing.rotation.y=s*.62
    const gl=box(wing,0,0,0,.045,.92,1.04,0x9ccbd7);gl.material=glassMat
    box(wing,0,.47,0,.06,.055,1.06,0xaeb6b8)
    box(wing,0,-.48,0,.065,.05,1.06,0x697275)
   }
  }
  for(const s of [-1,1])box(g0,s*.66,.023,9.86,.04,.007,1.35,0x4fe0ab,true)
  box(g0,0,.19,9.18,1.72,.04,1.46,0x3a3d3f)
  // A small kiosk/directory on the left of the gates.
  box(g0,-4.75,.86,8.9,.3,1.72,.14,0x263c3c)
  box(g0,-4.75,1.48,8.98,.78,.68,.05,0xe8e2d4)
  sign('1F',-4.75,1.48,9.02,.5,.28,'#0f403b','#fff8e6',0,g0)
  b.gateState=false
  // Stair, grand timber treads on a solid ivory base.
  {
   const {x0,x1,zBase,zTop,steps,rise}=S
   const run=(zBase-zTop)/steps,stepRise=rise/steps,cx=(x0+x1)/2,width=x1-x0
   for(let i=0;i<steps;i++){
    const top=(i+1)*stepRise,z=zBase-(i+.5)*run
    box(g0,cx,top/2,z,width,top,run,ivoryLight)
    box(g0,cx,top-.028,z,width+.06,.056,run+.035,warmWood)
    box(g0,cx,top+.006,z+.5*run+.01,width+.08,.022,.055,0xd9b77a)
    box(g0,cx,top-.08,z+.5*run+.005,width+.07,.045,.035,0xffe3b0,true)
   }
   const railLen=Math.hypot(zBase-zTop,rise*steps)+.26,ang=Math.atan2(rise*steps,zBase-zTop)
   for(const s of [-1,1]){
    const xx=cx+s*(width/2+.07)
    const zw=(zBase+zTop)/2,yw=rise/2
    const panel=glass(g0,xx,yw+.55,zw,.035,.86,railLen);panel.rotation.x=ang
    const rail=box(g0,xx,yw+1.02,zw,.075,.075,railLen,0xb08d57);rail.rotation.x=ang
    for(const t of [0,.5,1]){
     const z=zBase-(zBase-zTop)*t,y=(zBase-z)*steps/(zBase-zTop)*rise
     box(g0,xx,y+.52,z,.055,1.04,.055,0x8f8a80)
    }
   }
   // Low planter strip between the stair and the east wall.
   box(g0,13.55,.32,13.0,2.35,.6,6.4,stone)
   box(g0,13.55,.64,13.0,2.21,.08,6.26,0x878d84)
   for(let i=0;i<7;i++)box(g0,13.55+(i%2?.32:-.32),.88,10.0+i*.98,1.05,.6,.86,i%2?0x496c42:0x5a7b48)
  }
  // Big keyboard wall on the east wall above the stair.
  {
   const zc=13.0,yc=5.82
   box(g0,14.93,yc,zc,.16,4.44,8.06,0x8a6a49)
   box(g0,14.82,yc,zc,.16,4.12,7.72,walnut)
   for(const y of [3.72,7.92])box(g0,14.70,y,zc,.08,.12,7.46,bronze)
   for(const z of [9.24,16.76])box(g0,14.70,yc,z,.08,4.4,.12,bronze)
   plane(g0,keyboardCanvas(),14.68,yc,zc,7.3,3.68,-pi/2)
   box(g0,14.60,3.84,zc,.1,.07,7.42,0xffe2ae,true)
   // small plaque under the wall
   box(g0,14.68,3.45,13.0,.08,.34,2.7,0x143b39)
   sign('键盘墙 · KEYBOARD WALL',14.62,3.45,13.0,2.5,.26,null,'#fff8e6',-pi/2,g0)
  }
  // A pair of planters and benches keep the wide atrium human-scaled.
  for(const [x,z] of [[-14.0,17.5],[-11.8,17.6],[14.2,17.5]]){
   box(g0,x,.32,z,1.0,.62,1.0,stone)
   box(g0,x,.66,z,.86,.08,.86,0x8e948b)
   for(let i=0;i<4;i++)box(g0,x+(i%2?.14:-.12),.95+i*.04,z+(i%2?-.1:.12),.52,.62,.5,i%2?0x4b6d43:0x5d7c49)
  }
 }

 // ---- upper floors (2F-14F) ----------------------------------------------
 function buildUpper(f){
  const g=new T.Group();scene.add(g);g.position.y=3*f
  const names=lessons[f+1]||[]
  const rooms=names.map((name,i)=>({name,x:names.length===1?0:names.length===3?(i-1)*2.7:i?2.7:-2.7,id:name==='展厅'?0:/[AB]$/.test(name)?2:1}))
  levels.push({g,rooms})
  const slab=(...args)=>box(g,...args)
  // Corridor x -11..17; right side holds the stairwell and the lift.
  slab(3,-.065,2.55,28,.13,5.1,0xe4e0d8)
  slab(L.stair.cx,-.065,-2.25,4,.13,4.5,0xd5d1c8)
  for(let x=-10;x<=16;x+=1.5)slab(x,.002,2.5,.009,.004,5,0x9f988d)
  for(let z=.8;z<5;z+=1.0)slab(3,.003,z,27.6,.004,.009,0x9f988d)
  // Left side wall.
  slab(-11.07,1.5,2.55,.14,3,5.1,wall)
  slab(-10.98,1.4,2.55,.05,2.8,2.25,ink)
  {const mark=label(g,(f+1)+'F',-10.94,1.62,2.55,1.6,.85);mark.rotation.y=pi/2}
  slab(3,.01,2.5-1.55,27.8,.008,.055,brass)
  slab(3,2.842,2.5-1.42,27.8,.05,.083,0xfff9df,true)
  // Right side wall around the lift opening (z 1.65..3.35).
  for(const [z0,z1] of [[0,1.6],[3.4,5.1]])slab(17.07,1.5,(z0+z1)/2,.14,3,z1-z0,wall)
  slab(17.07,2.86,2.5,.14,.28,1.8,wall)
  slab(16.96,1.55,4.15,.06,2.7,1.3,ink)
  slab(16.96,.09,4.15,.06,.18,1.3,brass)
  slab(16.96,1.55,.78,.06,2.7,1.35,ink)
  slab(16.96,.09,.78,.06,.18,1.35,brass)
  {const mark=label(g,(f+1)+'F',16.9,1.62,4.62,1.4,.8);mark.rotation.y=-pi/2}
  slab(3,.01,2.5+1.55,27.8,.008,.055,brass)
  slab(3,2.842,2.5+1.42,27.8,.05,.083,0xfff9df,true)
  // Top wall with the commons opening on floors 2-7.
  if(occupied(f)){
   slab(-9.5,1.5,5.09,3,3,.17,wall);slab(6.5,1.5,5.09,21,3,.17,wall)
   slab(-6,2.77,5.05,4,.46,.18,wall)
   label(g,'共享学习区    ↑',-6,2.75,4.93,2.1,.285,true)
  }else slab(3,1.5,5.09,28,3,.17,wall)
  slab(3,.09,4.98,27.8,.16,.055,ink)
  // North room wall: classrooms on the left/centre, stairwell at x 8.1..12.1.
  slab(-1.47,1.5,-.1,19.06,3,.2,wall)
  slab(14.58,1.5,-.1,4.84,3,.2,wall)
  slab(-1.47,.08,.02,19.06,.16,.04,ink)
  for(let x=-10.4;x<7.8;x+=.9)slab(x,1.5,.01,.012,3,.02,0xbfb5a6)
  for(let x=12.6;x<16.8;x+=.9)slab(x,1.5,.01,.012,3,.02,0xbfb5a6)
  // Direction signs.
  label(g,'← 教室',-5.7,2.6,.06,1.55,.32)
  label(g,'楼梯 →',7.62,2.55,.06,1.48,.32)
  label(g,'电梯 →',15.78,2.55,.06,1.48,.32)
  if(!rooms.length)label(g,f===13?'展厅与办公室':f>=9?'教师办公室':'研究实验室',0,1.6,.05,3,.38)
  for(const {name,x,id:r} of rooms){
   slab(x,1.15,.06,1.95,2.3,.14,r===1?0x71553b:ink)
   for(const s of [-1,1]){
    slab(x+s*.455,1.1,.14,.89,2.2,.054,r===1?0xcda77a:0xad7750)
    slab(x+s*.45,1.49,.18,.46,.87,.035,0x344c52)
    slab(x+s*.105,1,.22,.035,.52,.063,brass)
   }
   label(g,name+(r===2?'  阶梯教室':r===1?'  普通教室':''),x,2.52,.15,2.37,.34)
  }
  // Two nine-riser flights with a half landing, now on the right (x=10.1).
  const sx=L.stair.cx
  slab(sx,1.5,-4.53,4,3,.12,wall)
  for(const s of [-1,1])slab(sx+s*2,1.5,-2.25,.1,3,4.5,wall)
  if(f<max-1){
   slab(sx,1.41,-3.6,4,.18,1.8,0xbdbab2)
   label(g,(f+1)+'F   ↗   '+(f+2)+'F',sx,3,-4.45,2,.48)
   slab(sx,4.16,-3.54,3,.04,.16,0xfff6da,true)
   for(const side of [-1,1]){
    for(let i=0;i<9;i++){
     const y=side<0?(i+1)/6:3-i/6,z=-.15-.3*i
     slab(sx+side,y-.113,z,1.99,.226,.3,0xb7b2a7)
     slab(sx+side,y+.004,z-side*.119,1.95,.012,.045,0xd7b47b)
     if(i%2===0)slab(sx+.08*side,y+.45,z,.037,.91,.04,ink)
    }
    for(const x of [sx+side*.08,sx+side*1.89])slab(x,2.23+side*.75+.25,-1.35,.055,.067,3.09,ink).rotation.x=-side*Math.atan(1/1.8)
   }
  }else{
   slab(sx,1.5,-.06,3.8,3,.12,wall)
   slab(sx,2.96,-2.25,4,.1,4.5,0xe4e0d7)
   slab(3,2.96,2.55,28,.1,5.1,0xe4e0d7)
  }
  label(g,f===max-1?'下降 ↓':f?'↑ 上行      下行 ↓':'↑ 上行',sx,2.57,.08,3.65,.31)
  // Lift on the east wall: silver frame, doors, call plate and indicator.
  liftFrame(g,1,2.5,true,true,f+1)
  addLandingDoors(f,1,2.5,true)
  // Shaft behind the east wall.
  slab(19.74,1.45,2.5,.14,2.9,2.96,0x394246)
  for(const z of [1.02,3.98])slab(18.38,1.45,z,2.7,2.9,.14,0x394246)
  slab(18.38,.008,2.5,2.7,.016,2.9,0x444b4e)
  // Light pool for this storey.
  slab(3,2.86,2.2,26,.04,.32,0xfff8e6,true)
  slab(L.stair.cx,2.96,-2.25,3.2,.04,.22,0xfff8e6,true)
  return g
 }
 for(let f=1;f<max;f++)buildUpper(f)
 const wing=commons(scene,sign)
 wing.g.visible=false

 // ---- lift control --------------------------------------------------------
 b.inCar=p=>{
  if(b.f===0)return p.x>L.lift.ground.x+.16&&p.z>L.lift.ground.z-1.1&&p.z<L.lift.ground.z+1.1
  return p.x>L.lift.upper.x+.16&&p.z>L.lift.upper.z-1.1&&p.z<L.lift.upper.z+1.1
 }
 b.ready=()=>b.open>=.99&&b.f===b.car
 b.liftApproach=p=>b.f===0
  ? p.x>L.lift.ground.x-2.4&&p.x<L.lift.ground.x+.5&&Math.abs(p.z-L.lift.ground.z)<1.5
  : p.x>L.lift.upper.x-2.0&&p.x<L.lift.upper.x+.4&&Math.abs(p.z-L.lift.upper.z)<1.45
 b.press=i=>{if(i<0||i>=max||!b.ready())return;b.selected=i;b.dest=i;b.called=true}
 b.click=(cam,x,y)=>{
  const ray=new T.Raycaster();ray.setFromCamera({x,y},cam)
  const hit=ray.intersectObjects(carButtons)[0]
  if(hit)b.press(carButtons.indexOf(hit.object))
 }
 b.call=()=>{if(b.car===b.dest){b.dest=b.f;b.called=true}}
 b.tick=(p,dt)=>{
  let aboard=b.inCar(p)
  if(b.car!==b.dest){
   if(aboard){
    const sh=shaftFor(Math.round(b.car))
    p.x=T.MathUtils.clamp(p.x,sh.x+.72,sh.x+2.08)
    p.z=T.MathUtils.clamp(p.z,sh.z-1.08,sh.z+1.08)
   }
   if(b.open>0)b.open=Math.max(0,b.open-dt*1.3)
   else{
    const diff=b.dest-b.car
    b.car+=Math.sign(diff)*Math.min(Math.abs(diff),dt*Math.min(1.38,.31+Math.abs(diff)*2))
    if(Math.abs(b.car-b.dest)<.001)b.car=b.dest
   }
  }else if(b.called)b.open=Math.min(1,b.open+dt*1.3)
  const nf=Math.round(b.car)
  if(nf!==carFloor){
   if(aboard){
    const a=shaftFor(carFloor),c=shaftFor(nf)
    p.x+=c.x-a.x;p.z+=c.z-a.z
   }
   carFloor=nf
  }
  const sh=shaftFor(carFloor)
  carPivot.position.set(sh.x,b.car*3,sh.z)
  carPivot.visible=aboard||(b.f===0?carFloor===0:Math.abs(carFloor-b.f)<=1)
  carReadouts.forEach((m,i)=>m.visible=i===Math.round(b.car))
  if(aboard){p.y=carPivot.position.y;b.f=Math.round(b.car)}
  if(b.f===0&&!aboard&&b.flight===null)lamp.intensity=0
  else{
   lamp.intensity=aboard?5:b.flight!==null?8:15
   lamp.position.set(p.x,(aboard||b.flight!==null)?p.y+2.47:b.f*3+2.4,p.z<0||p.z>4.7?p.z:2.3)
  }
  const sel=carButtons[b.selected]
  if(sel){carMarker.position.set(2.468,sel.position.y,sel.position.z)}
  // Level visibility: the atrium is 11.5 m tall and only belongs to 1F.
  levels.forEach(({g},i)=>{
   g.visible=b.f===0?i===0:i>=1&&Math.abs(i-b.f)<=1
  })
  wing.g.visible=occupied(b.f)&&b.f>=1
  if(wing.g.visible)wing.g.position.y=b.f*3
  // Landing doors: only the active floor opens; other bays stay shut.
  landing.forEach(({leaves,zc},f)=>{
   const open=b.car===f?b.open:0
   leaves.forEach((m,j)=>{
    m.position.z=zc+(2*j-1)*(.425+open*.55)
    m.position.x=f===0?L.corridor.x1-.08:16.90
   })
  })
  // Face-recognition terminals: idle amber until someone approaches.
  if(b.f===0){
   const near=Math.abs(p.z-L.gates.z)<4.2&&Math.abs(p.x)<6.2
   if(near!==b.gateState){
    b.gateState=near
    faceMat.map=near?faceOk:faceIdle;faceMat.needsUpdate=true
    for(const m of gateLeds)m.color.setHex(near?0x62e6a8:0xffbf55)
   }
  }
 }

 // ---- movement ------------------------------------------------------------
 function walkGround(p,x,z){
  const xd=L.lift.ground.x,zc=L.lift.ground.z
  if(b.inCar(p)){
   if(!b.ready())return
   if(x<xd+.16){
    if(x<xd-.55)return
    p.x=x;p.z=z;return
   }
   if(x>xd+2.06||Math.abs(z-zc)>1.12)return
   p.x=x;p.z=z;return
  }
  // Entering the active lift.
  if(x>L.corridor.x1-.45&&z<8.35){
   if(b.ready()&&Math.abs(z-zc)<.7&&x<xd+.6){b.selected=(b.f+1)%max;p.x=x;p.z=z;return}
   return
  }
  // Inside the lift corridor: keep between the side walls.
  if(z<8.35){
   if(x<L.corridor.x0+.45||z<.42)return
   p.x=x;p.z=z;p.y=0;return
  }
  // Lobby bounds and the stair.
  if(x<-14.45||x>14.45||z>18.22)return
  const S=L.stair,onStairs=p.y>.02&&p.x>=S.x0-.15&&p.x<=S.x1+.15
  if(x>=S.x0-.15&&x<=S.x1+.15&&z<S.zBase-.02){
   if(!onStairs&&p.z<S.zBase-.06)return
   x=T.MathUtils.clamp(x,S.x0+.12,S.x1-.12)
   z=Math.max(S.zTop+.05,z)
   p.x=x;p.z=z
   p.y=T.MathUtils.clamp((S.zBase-z)/(S.zBase-S.zTop)*S.rise,0,S.rise)
   if(z<=S.zTop+.14&&p.y>=S.rise-.12){
    b.f=1;b.flight=null;b.arrivalYaw=pi
    p.set(10.35,3,.45)
   }
   return
  }
  if(onStairs&&z<S.zBase-.1)return
  // Gate pedestals: walk through the centre or outer lanes, not through steel.
  for(const px of L.gates.pedestals){
   if(x>px-.35&&x<px+.35&&z>L.gates.z-.92&&z<L.gates.z+.92)return
  }
  if(x>12.2&&z>9.5&&z<16.3)return
  p.x=x;p.z=z;p.y=0
 }
 function walkUpper(p,x,z){
  const xd=L.lift.upper.x,zc=L.lift.upper.z
  if(b.inCar(p)){
   if(!b.ready())return
   if(x<xd+.16){
    if(x<xd-.6)return
    p.x=x;p.z=z;return
   }
   if(x>xd+2.06||Math.abs(z-zc)>1.12)return
   p.x=x;p.z=z;return
  }
  // Step into the lift on the east wall.
  if(x>16.62){
   if(b.ready()&&Math.abs(z-zc)<.7&&x<xd+.9){b.selected=(b.f+1)%max;p.x=x;p.z=z;return}
   return
  }
  if(z>4.67&&(!occupied(b.f)||!wing.allowed(x,z)))return
  // Descending from 2F to the atrium: step into the right-hand stair flight.
  if(z<0&&b.f===1&&p.z>=0&&x>10.1&&x<=11.97){
   b.f=0;b.flight=null;b.arrivalYaw=pi
   const zz=10.0
   p.set(L.stair.cx,Math.max(0,(L.stair.zBase-zz)/(L.stair.zBase-L.stair.zTop)*L.stair.rise),zz)
   return
  }
  if(z<0){
   if(x<8.23||x>11.97||z<-4.22||(z>-2.92&&Math.abs(x-L.stair.cx)<.26))return
   if(b.flight===null){
    const lower=b.f-(x>L.stair.cx?1:0)
    if(lower<0||lower>=max-1)return
    b.flight=lower
   }
   const step=Math.min(9,Math.ceil(-z/.3))
   p.y=3*b.flight+(x<L.stair.cx?step:18-step)/6
   b.f=Math.round(p.y/3)
  }else{
   if(x<-10.65||x>16.62)return
   if(b.flight!==null){b.f=b.flight+(x>L.stair.cx?1:0);p.y=b.f*3;b.flight=null}
   else if(x>16.62)return
  }
  p.x=x;p.z=z
 }
 b.walk=(p,x,z)=>{
  if(b.f===0)return walkGround(p,x,z)
  return walkUpper(p,x,z)
 }
 return b
}

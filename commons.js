import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// One active storey at a time. Each level meets the core at the same threshold.
export function commons(scene,sign){
 const g=new T.Group(),colliders=[],batches=new Map(),pi=Math.PI
 scene.add(g)
 const box=new T.BoxGeometry(),rod=new T.CylinderGeometry(.5,.5,1,18),soft=new RoundedBoxGeometry(1,1,1,2,.16)
 const ivory=0xedeae1,clay=0xd2af8b,steel=0x73808b,blue=0x344854,green=0x40695c
 function piece(geo,c,x,y,z,w,h,d,ry=0,lit=false){
 const key=geo.id+'-'+lit
 if(!batches.has(key))batches.set(key,{geo,lit,pieces:[]})
 const m=new T.Matrix4().makeRotationY(ry).scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
 batches.get(key).pieces.push([m,new T.Color(c)])
 }
 const slab=(...a)=>piece(box,...a),round=(...a)=>piece(rod,...a)
 function solid(x,z,w,d){colliders.push([x-w/2-.22,z-d/2-.22,x+w/2+.22,z+d/2+.22])}
 function glow(x,y,z,w,h,d){piece(box,0xfffbef,x,y,z,w,h,d,0,true)}
 function wall(x,z,w,d,c=ivory){slab(c,x,1.5,z,w,3,d);slab(0x343535,x,.044,z,w+.025,.088,d+.024)}
 function label(msg,x,y,z,w,h,angle=pi){sign(msg,x,y,z,w,h,null,'#6295ab',angle,g)}
 function floor(x,z,w,d,colors){
 const cv=document.createElement('canvas');cv.width=w*96;cv.height=d*96
 const a=cv.getContext('2d')
 a.fillStyle=colors[0];a.fillRect(0,0,cv.width,cv.height)
 let seed=303
 function random(){return (seed=seed*16807%2147483647)/2147483647}
 for(let i=0;i<w*d*17;i++){
 a.fillStyle=colors[Math.floor(random()*colors.length)]
 a.fillRect(Math.floor(random()*w*8)*12,Math.floor(random()*d*8)*12,12+Math.floor(random()*4)*12,12+Math.floor(random()*3)*12)
 }
 for(let i=0;i<w*d*650;i++){a.fillStyle=random()>.5?'#ffffff26':'#00000025';a.fillRect(random()*cv.width,random()*cv.height,1,2)}
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const carpet=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshPhongMaterial({map,shininess:1}))
 carpet.position.set(x,.009,z);carpet.rotation.x=-pi/2;carpet.receiveShadow=true;g.add(carpet)
 }
 floor(-6,10,4,10,['#e9d4ad','#dcc191','#dfb05e','#ebe9e3','#e5e1d9','#f4e1be'])
 floor(0,20,21,10,['#748da9','#929fae','#577697','#cfced0','#e7e6dd','#8096a8','#476683'])
 wall(-4,10,.12,10,clay);wall(-9.25,15,2.5,.12);wall(3.25,15,14.5,.12)
 wall(0,25,21,.16);wall(-10.5,20,.14,10,clay);wall(10.5,20,.14,10)
 slab(ivory,0,2.99,15,21,.12,20)
 for(let i=-4;i<=5;i++){
 const x=i*2
 slab(0xd7d6d0,x,2.75,20,.15,.35,10)
 for(let k of [-.23,.18,.29])slab(ivory,x+k,2.72,20,.062,.087,10)
 }
 for(let i=0;i<10;i++){
 let z=5.5+i
 slab(0xc9cacc,-6,2.77,z,4,.17,.105)
 slab(blue,-8.12,.42,z,.13,.84,1)
 slab(0x93a1ac,-8.02,1.49,z+.5,.09,3,.066)
 slab(0x82919b,-8.02,1.07,z,.07,.054,1)
 slab(0x677e9d,-8.04,2.69,z,.025,.14,1)
 if(i%2===0){
 slab(0x555457,-6,2.59,z,.13,.17,.13);glow(-6,2.496,z,.105,.012,.105)
 }
 }
 const glass=new T.Mesh(new T.BoxGeometry(.022,2.88,10),new T.MeshPhongMaterial({color:0x68849a,transparent:true,opacity:.21,depthWrite:false}))
 glass.position.set(-8.1,1.44,10);g.add(glass)
 slab(0x687781,-22,-2,12,6,21,40)
 for(let j=-8;j<=8;j++){
 slab(0xcfd0d1,-18.74,-2,12+j*1.62,.66,21,.21)
 for(let f=-3;f<3;f++)slab(0x344454,-18.96,3*f+1.2,12+j*1.62,.12,2.53,1.52)
 }
 for(let j=0;j<5;j++)piece(newBall,0x496644,-13,-3.1,5+j*2.8,4,4.4,4)
 for(let x of [-7.65,-6.9,-5.23,-5.09,-4.85])slab(0xe1dfdb,x,2.68,10,.083,.092,10)
 for(let z of [8,12]){
 slab(0x987359,-4.09,1.16,z,.11,2.32,1.17)
 slab(blue,-4.16,1.43,z,.04,.93,.31)
 slab(steel,-4.2,1,z-.36,.13,.055,.25)
 }
 for(let z of [7,13]){
 piece(soft,ivory,-7.58,.42,z,.58,.09,1.84)
 for(let k of [-1,1])slab(steel,-7.58,.2,z+k*.69,.45,.4,.048)
 solid(-7.58,z,.58,1.84)
 }
 // Stepped platform and curved modular seating under suspended rings.
 label('C D S',-10.38,1.74,20,6.3,1.68,pi/2)
 for(let j=0;j<3;j++)slab(clay,-10+j*.42,.3-j*.1,20,1,.6-j*.2,7.3)
 solid(-9.55,20,1.89,7.3)
 for(let i=-8;i<=8;i++){
 const a=i*.181,x=-5.2+Math.cos(a)*2.43,z=20+Math.sin(a)*2.43
 piece(soft,0x507b70,x,.265,z,.94,.51,.53,-a)
 piece(soft,0xe9e4d7,x+.31*Math.cos(a),.688,z+.31*Math.sin(a),.32,.47,.534,-a)
 solid(x,z,.76,.71)
 }
 for(let [x,z] of [[-5.55,20],[-1.1,18.1],[2.3,21.6]]){
 const ring=new T.Mesh(new T.TorusGeometry(.94,.029,8,72),new T.MeshBasicMaterial({color:0xfffbe7}))
 ring.position.set(x,2.42,z);ring.rotation.x=pi/2;g.add(ring)
 for(let s of [-1,1])slab(steel,x+s*.94,2.68,z,.008,.5,.008)
 round(ivory,x,.736,z,1.25,.052,1.25);round(steel,x,.36,z,.086,.72,.086);round(steel,x,.04,z,.62,.061,.62)
 solid(x,z,1.12,1.12)
 for(let i=0;i<3;i++){
 const a=i*pi*2/3,u=x+.96*Math.cos(a),v=z+.96*Math.sin(a)
 if(x< -5)round(i===0?0xf6bf36:0x535d62,u,.23,v,.51,.46,.51)
 else{
 piece(soft,ivory,u,.45,v,.51,.082,.49,-a)
 piece(soft,i===1?green:ivory,u+.22*Math.cos(a),.68,v+.22*Math.sin(a),.074,.43,.5,-a)
 for(let j of [-1,1])for(let k of [-1,1])slab(clay,u+.16*j,.21,v+.16*k,.045,.42,.045)
 }
 solid(u,v,.46,.46)
 }
 }
 for(let i=0;i<6;i++){
 const x=-6.8+i*2.85
 slab(0x516478,x,1.52,24.88,2.73,2.84,.04)
 slab(0xc1c3be,x,1.14,24.81,2.73,.061,.07)
 slab(steel,x,1.51,24.81,.049,2.83,.06)
 for(let j=0;j<6;j++)slab(0x8293a3,x-1.24+j*.46,1.63,24.845,.09,2.28,.02)
 }
 // Studio with mint dividers, ceiling panels and illuminated display wall.
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)glow(4.4+i*1.66,2.55,16+j*2.5,.92,.04,.59)
 for(let z of [17.4,21.1]){
 slab(0xdfd4bf,7.28,.74,z,4.8,.08,1.2);solid(7.28,z,4.8,1.56)
 slab(0x86b6ac,7.28,1.08,z,4.8,.68,.06)
 for(let k of [-1,1])slab(steel,7.28+2.24*k,.35,z,.066,.7,1.08)
 for(let i=0;i<3;i++)for(let s of [-1,1]){
 const x=5.8+1.47*i
 slab(blue,x,1.098,z+s*.26,.73,.43,.055)
 slab(steel,x,.9,z+s*.25,.08,.23,.08)
 slab(0x354650,x,.45,z+s*.89,.46,.09,.49)
 slab(0x354650,x,.74,z+s*1.12,.46,.56,.08)
 round(steel,x,.225,z+s*.89,.062,.45,.062)
 solid(x,z+s*.89,.5,.57)
 }
 }
 for(let x of [5.55,8.59]){
 slab(blue,x,1.52,15.14,2.94,1.76,.115)
 for(let j=0;j<29;j++)piece(box,j%3===0?0x5bc8f2:0xffae54,x-1.32+j*.094,1.25,15.205,.067,.1+.61*Math.sin(j*.47)**2,.012,0,true)
 label('C D S     /     STUDIO',x,2,15.205,2.53,.23,0)
 }
 for(let i=0;i<23;i++)piece(newBall,[0xf4b82f,0x54c1e1,0xcd4e34,0xece3ca,0x7567cf][i%5],4+i*.245,.18+.23*Math.sin(i*2.2)**2,15.72+.17*Math.cos(i),.39,.41,.39)
 solid(6.7,15.6,6,.67)
 const cloth=document.createElement('canvas');cloth.width=cloth.height=128
 const a=cloth.getContext('2d'),gradient=a.createRadialGradient(64,64,4,64,64,64)
 gradient.addColorStop(0,'#161a2190');gradient.addColorStop(1,'#161a2100')
 a.fillStyle=gradient;a.fillRect(0,0,128,128)
 const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(cloth),transparent:true,depthWrite:false})
 const shadows=new T.InstancedMesh(new T.PlaneGeometry(1,1),shadow,colliders.length)
 colliders.forEach(([x,z,u,v],i)=>shadows.setMatrixAt(i,new T.Matrix4().makeRotationX(-pi/2).scale(new T.Vector3((u-x)*1.47,(v-z)*1.47,1)).setPosition((x+u)/2,.013,(z+v)/2)))
 g.add(shadows)
 for(let [key,{geo,lit,pieces}] of batches){
 const m=new T.InstancedMesh(geo,lit?new T.MeshBasicMaterial():new T.MeshPhongMaterial({shininess:13}),pieces.length)
 pieces.forEach(([mat,c],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,c)})
 m.castShadow=m.receiveShadow=!lit;g.add(m)
 }
 return {g,allowed(x,z){
 if(z<15.32&&(x< -7.67||x> -4.33)||z>24.48||Math.abs(x)>10.15)return false
 return !colliders.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d)
 }}
}
const newBall=new T.SphereGeometry(.5,12,10)

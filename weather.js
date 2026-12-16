import * as T from 'three'
export function climate(scene,surf){
 const points=new Float32Array(6*2600)
 for(let i=0;i<points.length;i+=6){
 points[i]=Math.random()*32-16;points[i+1]=Math.random()*20-7;points[i+2]=Math.random()*32-16
 }
 const geo=new T.BufferGeometry(),attr=new T.BufferAttribute(points,3)
 geo.setAttribute('position',attr)
 const drops=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xd4edff,transparent:true,opacity:.35,depthWrite:false}))
 drops.frustumCulled=false;scene.add(drops)
 let kind=Math.floor(Math.random()*3),block=-1,wet=Number(kind===2),cloud=kind*.5
 return {
 get label(){return ['晴','阴','雨'][kind]},
 set(value){kind=value;cloud=value*.5;wet=Number(value===2)},
 update(t,dt,cam){
 if(block!==Math.floor(t/60)){
 if(block>=0)kind=Math.floor(Math.random()*3)
 block=Math.floor(t/60)
 }
 cloud=T.MathUtils.damp(cloud,kind*.5,.55,dt)
 wet=T.MathUtils.damp(wet,Number(kind===2),.23,dt)
 surf.wet.value=wet;surf.cloud.value=cloud;surf.elapsed.value+=dt
 drops.visible=wet>.04
 if(drops.visible){
 drops.material.opacity=.36*wet
 drops.position.copy(cam.position)
 for(let i=0;i<points.length;i+=6){
 points[i+1]-=dt*(10+i%7)
 if(points[i+1]<-7)points[i+1]+=20
 points[i]+=.83*dt;if(points[i]>16)points[i]-=32
 points[i+3]=points[i]+.022;points[i+4]=points[i+1]-.26;points[i+5]=points[i+2]
 }
 attr.needsUpdate=true
 }
 return cloud
 }}
}

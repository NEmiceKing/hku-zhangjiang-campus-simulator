import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const yellow=0xfbbb15,dark=0x232b35,metal=0x98a8ab
export function cycles(scene,racks){
 let parts=[]
 const rod=new T.CylinderGeometry(1,1,1,8),up=new T.Vector3(0,1,0)
 function add(geo,c,x,y,z,w=1,h=1,d=1,q=new T.Quaternion()){
 const g=geo.index?geo.toNonIndexed():geo.clone()
 g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d)))
 const color=new T.Color(c),attr=new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
 for(let i=0;i<attr.count;i++)attr.setXYZ(i,color.r,color.g,color.b)
 g.setAttribute('color',attr);parts.push(g)
 }
 function line(a,b,r,c=yellow){
 let p=new T.Vector3(...a),v=new T.Vector3(...b).sub(p)
 add(rod,c,...p.addScaledVector(v,.5).toArray(),r,v.length(),r,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 function finish(){
 const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshPhongMaterial({vertexColors:true}));mesh.receiveShadow=mesh.castShadow=true;parts=[];return mesh
 }
 for(let s of [-1,1]){
 let z=s*.54
 for(let [r,t,c] of [[.314,.026,dark],[.283,.014,yellow]])add(new T.TorusGeometry(r,t,8,40).rotateY(Math.PI/2),c,0,.34,z)
 for(let i=0;i<16;i++)line([0,.34,z],[0,.34+.28*Math.sin(i*.393),z+.28*Math.cos(i*.393)],.003,metal)
 line([-.073,.34,z],[.073,.34,z],.041,dark)
 line([s*.05,.34,.54],[s*.05,.3,0],.016)
 line([s*.05,.34,.54],[0,.74,.125],.015)
 line([s*.05,.34,-.54],[0,.88,-.398],.02)
 line([s*.16,1.1,-.32],[s*.31,1.1,-.32],.025,dark)
 for(let y of [.8,.91,1])line([s*.176,y,-.78],[s*.176,y,-.5],.009,dark)
 for(let y of [.8,.85,.9,.95,1])line([-.176,y,-.64+s*.14],[.176,y,-.64+s*.14],.006,dark)
 for(let i=-2;i<=2;i++)line([s*.176,.8,-.64+i*.07],[s*.176,1,-.64+i*.07],.006,dark)
 }
 line([0,.3,0],[0,.88,.16],.034)
 line([0,.3,0],[0,.74,-.433],.044)
 line([0,.52,.069],[0,.84,-.407],.023)
 line([0,.8,-.42],[0,1.1,-.32],.025,metal)
 line([-.24,1.1,-.32],[.24,1.1,-.32],.019,metal)
 add(new T.SphereGeometry(1,14,10),dark,0,.873,.155,.107,.044,.162)
 add(new T.BoxGeometry(),yellow,0,.78,-.64,.36,.06,.32)
 const frame=finish()
 const all=racks.map(([x,z],i)=>Array.from({length:8},(_,j)=>{
 const m=frame.clone(),shift=(j-3.5)*.79
 m.position.set(x+(i?shift:0),.147,z+(i?0:shift));m.rotation.y=i?Math.PI:-Math.PI/2;scene.add(m);return m
 }))
 const ride=new T.Group();ride.add(frame);scene.add(ride);ride.visible=false
 for(let s of [-1,1]){
 line([0,0,0],[s*.114,0,s*.159],.014,dark)
 add(new T.BoxGeometry(),dark,s*.114,0,s*.159,.116,.034,.074)
 }
 const crank=finish();ride.add(crank);crank.position.y=.3
 return {ride,all,crank}
}

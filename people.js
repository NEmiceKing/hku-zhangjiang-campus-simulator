import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.81})
const sphere=new T.SphereGeometry(.5,14,10).toNonIndexed()
const soft=new RoundedBoxGeometry(1,1,1,2,.19)
const tube=new T.CylinderGeometry(.5,.5,1,12).toNonIndexed()
export function person(shirt,hair,bag,style=0,sitting=false){
 const root=new T.Group(),limbs=[],knees=[],skin=[0xe6b18c,0xce916e,0xf1c39f,0xc68c6b][style%4],pants=[0x283342,0x494a47,0x3b5268,0x302f35][style%4],shoe=0xeeeae0
 let parts=[]
 function piece(geo,c,x,y,z,w,h,d,rz=0,rx=0,ry=0){
 const g=geo.clone(),col=new T.Color(c)
 g.scale(w,h,d);g.rotateX(rx);g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z)
 const v=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
 for(let i=0;i<v.count;i++)v.setXYZ(i,col.r,col.g,col.b)
 g.setAttribute('color',v);parts.push(g)
 }
 function finish(p,x=0,y=0,z=0){
 let mesh=new T.Mesh(mergeGeometries(parts),fabric);parts=[];mesh.castShadow=mesh.receiveShadow=true
 mesh.position.set(x,y,z);p.add(mesh);return mesh
 }
 const oval=(...a)=>piece(sphere,...a),pad=(...a)=>piece(soft,...a)
 // Adult proportions. Local forward is negative Z.
 pad(shirt,0,1.21,0,.366,.535,.222)
 oval(shirt,0,1.418,0,.452,.154,.245)
 oval(pants,0,.938,0,.36,.195,.228)
 piece(tube,skin,0,1.51,0,.118,.146,.121)
 oval(shirt,0,1.467,0,.21,.056,.197)
 oval(skin,0,1.646,-.012,.196,.254,.215)
 oval(skin,0,1.596,-.041,.159,.147,.151)
 oval(skin,0,1.617,-.118,.027,.042,.031)
 oval(0x884e42,0,1.58,-.112,.051,.006,.007)
 oval(hair,0,1.706,.004,.215,.165,.238)
 oval(hair,0,1.64,.049,.199,.191,.133)
 for(let i=-4;i<=4;i++)oval(hair,i*.02,1.712-.016*Math.abs(i/4),-.082+.0024*i*i,.05,.099+.009*Math.cos(i*2),.064,.42)
 if(style%3===1){oval(hair,0,1.55,.123,.12,.29,.105,0,-.21);oval(hair,0,1.683,.123,.117,.095,.115)}
 for(const s of [-1,1]){
 oval(skin,.098*s,1.621,0,.032,.059,.034)
 oval(hair,.091*s,1.671,-.019,.024,.085,.074)
 oval(0x372825,s*.038,1.644,-.111,.017,.012,.011)
 oval(hair,s*.039,1.665,-.111,.044,.007,.009,-s*.07)
 if(style%3===2){
 const ring=new T.TorusGeometry(.031,.0027,5,18).toNonIndexed()
 piece(ring,0x33343a,s*.038,1.642,-.124,1,.82,1)
 pad(0x33343a,s*.007,1.646,-.126,.017,.004,.004)
 }
 if(bag)pad(bag,.135*s,1.307,-.02,.046,.353,.245,s*.088)
 }
 if(bag){
 pad(bag,0,1.2,.185,.343,.45,.19);pad(bag,0,1.11,.274,.30,.205,.093)
 pad(0x433939,0,1.165,.325,.253,.012,.01);pad(0xd2b795,0,1.309,.284,.069,.045,.01)
 pad(0xbcb6aa,.102,1.147,.335,.01,.036,.012)
 }
 finish(root)
 for(const s of [-1,1]){
 pad(shirt,0,-.112,0,.125,.283,.155,s*.05)
 oval(skin,0,-.261,0,.094,.163,.096)
 oval(skin,0,-.409,-.027,.087,.285,.086,0,.19)
 oval(skin,0,-.576,-.066,.065,.136,.084)
 oval(skin,-s*.026,-.562,-.092,.034,.074,.035)
 let arm=finish(root,s*.224,1.409);arm.rotation.z=s*.045;limbs.push(arm)
 pad(pants,0,-.218,0,.157,.466,.194)
 let leg=finish(root,s*.093,.935);limbs.push(leg)
 pad(pants,0,-.2,0,.128,.427,.158)
 pad(shoe,0,-.414,-.052,.129,.116,.27)
 pad(0xbcbabb,0,-.465,-.054,.132,.031,.277)
 for(let j=0;j<3;j++)pad(0xc1b8a8,0,-.355,-.071-j*.023,.088,.007,.011)
 let knee=finish(leg,0,-.45);knees.push(knee)
 if(sitting){leg.rotation.x=Math.PI/2;knee.rotation.x=-Math.PI/2;arm.rotation.x=.55}
 }
 root.userData={limbs,knees};return root
}

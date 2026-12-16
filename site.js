// Metres. X increases east, Z south. West stop = (0,0).
export const X=635,Z=-639
// East-row main doors all moved onto the side adjacent to the neighbouring
// building: CDS-1 and Building 5 face south (+Z); CDS-2 faces north (-Z),
// directly opposite CDS-1 across the east lane. Values are the facade planes.
export const doors={
 cds1:{x:X+58,z:Z-87.5,out:1,label:'CDS-1'},
 cds2:{x:X+58,z:Z-60.5,out:-1,label:'CDS-2'},
 club:{x:X+58,z:Z-150.5,out:1,label:'五号楼'}
}
export const blocks=[
 // Structural widths and depths estimated from the developer's perspective.
 // south, middle, north rows. Eaves include a 0.9 m parapet.
 [44,44,42,12.8,17],[98,44,42,12.8,17],[154,44,48,12.8,17],
 [49,-11,47,12.8,19],[150,-11,53,12.8,19],
 [67,-64,47,12.8,19],[129,-64,53,12.8,19]
]
export function buildSite({T,cube,box,block,shape,rod,pole,tree,road,roads,rnd,bench,tower,lights,scene,sign}){
const silver=0xd3d5d4,stone=0xc2bfb7,dark=0x293039,bronze=0x847461,metal=0x707981,cement=0xa4a6a6
const glassGeo=new T.BoxGeometry(),pavingGeo=new T.BoxGeometry(),grassGeo=new T.BoxGeometry()
const panel=(...args)=>shape(glassGeo,...args)
const pave=(x,z,w,d,c=0xb9b5ad,y=.118)=>shape(pavingGeo,x,y-.05,z,w,.1,d,c)
const lawn=(x,z,w,d,c=0x698343,y=.14)=>shape(grassGeo,x,y-.08,z,w,.16,d,c)
const pi=Math.PI
lawn(300,-320,2100,1700,0x667f4f,-.06)
road(-53,-92,106);road(0,-363,964,true);road(102.5,-92,205);road(205,-83.5,373,true)
road(358,-270,950);road(338,-373,990,true);road(320,103,975)
road(527,-567,648,true);road(550,Z,582);road(510,-863,695);road(744,-566,668,true);road(692,-714,104)
const junctions=[]
for(let [a,b,l,v] of roads)if(v)for(let [x,z,len,u] of roads)if(!u&&Math.abs(a-x)<=len/2&&Math.abs(z-b)<=l/2)junctions.push([a,z])
for(let [x,z] of junctions){
 box(x,.108,z,16.35,.085,16.35,0x444950)
 for(let i=-5;i<=5;i++)for(let k of [-6.7,6.7]){
 box(x+k,.16,z+i*.83,2.5,.02,.39,0xdddcd2);box(x+i*.83,.16,z+k,.39,.02,2.5,0xdddcd2)}
 for(let s of [-1,1]){
 pole(x+s*8.6,2.9,z+8.6,.14,5.8,.14,dark)
 box(x+s*6,5.7,z+8.6,5.4,.1,.11,dark)
 box(x+s*3.4,5.45,z+8.6,.46,1.28,.32,dark)
 for(let j of [-1,0,1])shape(rod,x+s*3.4,5.45+.38*j,z+8.78,.28,.06,.28,j===-1?0x42cfa4:0x27292e,0,0,pi/2)
 }
}
for(let [x,z,len,v] of roads){
 for(let s of [-1,1]){
 box(x+(v?s*5:0),.09,z+(v?0:s*5),v?.19:len,.17,v?len:.19,0xc4c1b9)
 for(let j=-len/2+5,k=0;j<len/2;j+=11,k++){
 const a=x+(v?s*8.7:j),b=z+(v?j:s*8.7)
 if(junctions.some(([i,h])=>Math.hypot(i-a,h-b)<14)||Math.hypot(a,b)<14||Math.hypot(a-X,b-Z)<28||z===-714)continue
 tree(a,b,1.1+rnd()*.42,true)
 if(k%3===1){
 pole(a,4,b,.15,8,.15,metal)
 box(a-(v?s:0),8,b-(v?0:s),v?2.15:.14,.12,v?.14:2.15,metal)
 box(a-(v?2*s:0),7.96,b-(v?0:2*s),v?1:.48,.17,v?.48:1,silver)
 }
 }
 }
}
for(let i=0;i<14;i++)tower(-55,-785+66*i,52,42,6+i%7)
for(let x of [57,151,264,395,472,809])for(let i=0;i<9;i++)tower(x,-321-i*63,58,42,4+Math.floor(rnd()*8))
for(let i=0;i<9;i++)tower(i*94,-925,57,61,8)
for(let x of [56,150,268,403,470,640])for(let z of [-148,-219])tower(x,z,54,37,6+Math.floor(rnd()*7))
for(let x of [264,411,480])for(let z of [-40,36])tower(x,z,61,50,9)
for(let i=0;i<6;i++)tower(40+i*82,163,46,43,12)
for(let j of [-422,-540]){
 lawn(635,j,76,110,0x397752)
 for(let s of [-1,1]){box(635+s*34,.15,j,.14,.02,105,silver);box(635,.15,j+s*52,68,.02,.14,silver)}
 box(635,.15,j,68,.02,.14,silver)
}
// Residence. Three parallel rows around the open garden.
function residence([x,z,w,d,n]){
 const h=n*3+.9,front=z+d/2
 block(x,z,w,d)
 box(x,h/2,z,w-.4,h,d-.45,0x696f76)
 box(x,h-.45,z,w+.6,.9,d+.9,silver)
 box(x,h-.5,z,w+.77,.1,d+1,metal)
 box(x,h-.95,z,w+.75,.15,d+.97,dark)
 const bays=Math.round(w/3.15)
 for(let s of [-1,1]){
 let edge=z+s*d/2
 box(x,h+.025,edge-s*.35,w,.05,.53,metal)
 if(s>0)for(let f of [-1,1]){
 box(x+f*w*.23,h+.61,z,6.45,1.22,4.89,cement)
 box(x+f*w*.23,h+1.29,z,6.68,.15,5.1,stone)
 }
 for(let k=0;k<Math.floor(w/1.2);k++)box(x-w/2+.57+k*1.2,h-.38,edge+s*.53,.084,.8,.18,metal)
 for(let i=0;i<n;i++){
 const y=i*3+1.48
 panel(x,y,edge,w,.01+2.85,.33,0x506070)
 box(x,y+1.38,edge+s*.32,w,.28,1.32,0xbac0c2)
 box(x,y-1.24,edge+s*.33,w,.34,1.28,0x828b92)
 if(s>0){
 panel(x,y-.78,edge+.86,w,.86,.08,0x788e9c)
 box(x,y-.32,edge+.89,w,.059,.08,0x414952)
 }
 for(let j=0;j<bays;j++){
 let u=x-w/2+(j+.5)*w/bays
 const tone=[0x455361,0x7b8285,0x46515d,0x576775,0x4c5e71,0x92969a][Math.floor(rnd()*6)]
 panel(u,y,edge+s*.19,w/bays-.11,2.58,.075,tone)
 if(s>0)box(u,y-.77,edge+.91,.035,.9,.05,dark)
 }
 }
 for(let i=0;i<=bays*2;i++){
 let u=x-w/2+w*i/(bays*2)
 box(u,h/2-.4,edge+s*.27,i%2?.055:.14,h-.9,.12,dark)
 }
 for(let a of [-.5,-.27,.08,.37,.5]){
 let u=x+a*w
 box(u,h/2,edge+s*.64,.54,h,1.08,silver)
 box(u+.24,h/2,edge+s*1.18,.045,h,.06,metal)
 }
 for(let a of [-.22,.26]){
 box(x+a*w,h/2,edge+s*.4,1.27,h-.9,.45,metal)
 for(let i=0;i<6;i++)box(x+a*w-.48+i*.19,h/2,edge+s*.67,.065,h-.9,.08,0xa9b0b3)
 }
 for(let i=0;i<n;i++){
 box(x+s*(w/2-.81),i*3+1.46,edge+s*.4,1.65,2.64,.22,0x38434f)
 box(x+s*(w/2-.81),i*3+1.46,edge+s*.56,.077,2.67,.08,dark)
 }
 let side=x+s*w/2
 box(side,h/2,z,.4,h,d-1,silver)
 for(let a of [-3.7,3.7]){
 panel(side+s*.23,h/2,z+a,.1,h-1.8,3.1,0x3b4e60)
 for(let i=1;i<n;i++)box(side+s*.26,i*3,z+a,.23,.27,3.2,stone)
 box(side+s*.31,h/2,z+a,.14,h,.08,dark)
 }
 }
 box(x,2,front+1.12,7.8,4,1.18,silver)
 panel(x,1.83,front+1.73,6.5,3.36,.13,0x273945)
 box(x,3.73,front+2.65,8.5,.31,4.8,bronze)
 for(let i=-2;i<=2;i++)box(x+i*1.25,1.83,front+1.85,.076,3.5,.13,metal)
 pave(x,front+5,10,9,stone,.16)
}
lawn(104,-5,184,164)
for(const b of blocks)residence(b)
for(let z of [-80,-37,0,29,63])pave(104,z,174,z===0?7:4,0xb7b4ab,.151)
for(let x of [20,80,112,186])pave(x,-8,4,148,cement,.154)
pave(97,-15,12,95,stone,.153)
for(let x of [84,110])for(let z of [-31,-21,-11,11,21]){
 tree(x,z,1.14+rnd()*.44)
 bench(x+(x<95?3:-3),z+2)
}
for(let x=26;x<190;x+=9)for(let z of [-78,-44,23,59]){
 if(Math.abs(x-97)>17)tree(x,z+rnd()*2,.85+rnd()*.78)
}
for(let z of [-28,16]){
 pave(97,z,20,10,0x918e85,.161)
 for(let i=-4;i<=4;i++){
 box(97+i*2,.21,z+4,.14,.14,.14,0xffefbb)
 box(97+i*2,.21,z-4,.14,.14,.14,0xffefbb)
 }
}
// Perimeter planting and the south green strip.
for(let i=0;i<42;i++){
 let x=15+i*4.33
 for(let s of [-1,1])tree(x,(s>0?84:-78)+rnd()*7,.87+rnd()*.92)
 for(let j=0;j<10;j++){
 const a=x+rnd()*4,z=70+Math.sin(a*.083)*3+rnd()*4
 shape(newShrub(),a,.72,z,2.9,1.1+rnd()*.6,2.8,0x475c38)
 }
}
function newShrub(){return newShrub.geo??=new T.IcosahedronGeometry(.5,0)}
for(let s of [-1,1])for(let j=0;j<31;j++){
 const a=96+15*s,b=j*1.87-34
 if(Math.abs(b)<4)continue
 for(let k=0;k<6;k++)shape(newShrub(),a+rnd()*1.7,.42,b+rnd()*1.8,1.48,.8+rnd()*.42,1.4,k%2?0x51683c:0x657e46)
}
// Open wire deer sculptures in the developer's courtyard rendering.
const wire=0xe4ded0
function deer(x,z,size,dir){
 const mesh=new T.SphereGeometry(.5,10,8)
 function line(a,b,r){
 const v=new T.Vector3(...a),q=new T.Vector3(...b),mid=v.clone().lerp(q,.5)
 const diff=q.sub(v),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),diff.clone().normalize()))
 shape(rod,x+mid.x*dir*size,.18+mid.y*size,z+mid.z*size,r*size,diff.length()*size,r*size,wire,e.z*dir,0,e.x)
 }
 shape(mesh,x,.18+1.08*size,z,1.43*size,.58*size,.46*size,wire)
 for(let k of [-1,1])for(let s of [-1,1]){
 let a=k*.48,b=s*.16
 line([a,1,b],[a+.09*k,.54,b],.095)
 line([a+.09*k,.54,b],[a-.04*k,0,b],.057)
 }
 line([.53,1.15,0],[.85,1.91,0],.27)
 shape(mesh,x+dir*.98*size,.18+1.9*size,z,.51*size,.24*size,.24*size,wire,-.35*dir)
 for(let s of [-1,1]){
 line([.84,1.97,0],[.55,2.43,s*.35],.043)
 line([.71,2.19,s*.16],[.8,2.49,s*.24],.032)
 line([.61,2.34,s*.29],[.36,2.56,s*.44],.03)
 }
}
lawn(97,-15,10,12,0x72894b,.172)
deer(96,-15,1.22,1);deer(99,-14,.79,-1);deer(94,-12,.69,1)
// West entrance. Slatted enclosure, two glazed bays and shaded crossing.
pave(19,0,26,15,0xaca9a1,.157)
for(let s of [-1,1]){
 block(14,s*43,1,72)
 box(14,.33,43*s,.7,.62,72,cement)
 for(let i=7;i<79;i+=.19)box(14,1.25,i*s,.13,1.85,.055,dark)
 for(let i=8;i<77;i+=4)box(14,1.2,i*s,.32,2.4,.29,metal)
 for(let i=10;i<76;i+=8)tree(17,s*i,1.38)
 block(15,6.5*s,5,4.6)
 box(15,1.8,6.5*s,5,3.6,4.6,0x545451)
 panel(15,2.06,6.5*s,5.08,2.46,4.68,0x374954)
 for(let i=0;i<=4;i++)box(15,2,4.2*s+i*1.15*s,5.18,2.5,.058,bronze)
 for(let i=0;i<24;i++)box(17.64,1.96,(6.4+i*.1)*s,.27,3.6,.044,bronze)
 box(15,.51,6.5*s,5.2,.78,4.87,stone)
 for(let j of [2.2,3.4]){pole(16,.66,j*s,.16,1.1,.16,dark);pole(16,1.09,j*s,.17,.08,.17,silver)}
 for(let j=1;j<=4;j++)tree(23+6*j,7*s,.96+rnd()*.45)
}
box(15,4,0,7.8,.57,20,0x474640)
box(15,4.35,0,8,.14,20.2,bronze)
for(let j=-34;j<=34;j++)box(15,3.69,j*.28,7.5,.12,.1,0x987459)
for(let k of [-1,1])box(15,3.62,k*3,7.2,.05,.095,0xfff0c3)
// South court: west colonnade, east stacked bays, auditorium over the stairs.
const floor=3
function curtain(x,z,w,d,count,mode,base=0){
 let height=count*floor,top=base+height
 block(x,z,w,d)
 box(x,base+height/2,z,w-.4,height,d-.4,dark)
 for(let side of [-1,1])for(let axis of [0,1]){
 let len=axis?d:w
 function facade(g,u,y,offset,b,h,depth,color){
 let r=side*((axis?w:d)/2+offset)
 g(x+(axis?r:u),base+y,z+(axis?u:r),axis?depth:b,h,axis?b:depth,color)
 }
 let n=Math.round(len/1.38),step=len/n
 for(let i=0;i<n;i++){
 let u=(i+.5)*step-len/2
 for(let j=0;j<count;j++){
 let c=[0x35404f,0x3e4d61,0x394857,0x455263,0x4b5866,0x596676][Math.floor(rnd()*6)]
 panelAt(u,j,c)
 }
 function panelAt(u,j,c){
 facade(panel,u,j*floor+floor/2,0,step-.023,floor-.06,.13,c)
 if(j>0&&rnd()<.27){
 const pane=new T.Mesh(cube,windowMat)
 let r=side*((axis?w:d)/2+.076)
 pane.position.set(x+(axis?r:u),base+j*floor+1.24,z+(axis?u:r))
 pane.scale.set(axis?.02:step-.09,2.23,axis?step-.09:.02)
 scene.add(pane);lights.push(pane)
 }
 }
 facade(box,u-step/2,height/2,.11,.065,height,.12,dark)
 if(mode===1){
 const solid=axis?i<n*.105:(i>n*.86)
 if(solid)facade(box,u,height/2,.29,step+.012,height,.48,0xcacccc)
 else if(axis||i<n*.54){
 facade(box,u,height/2,.38,.28,height,.72,0xd4d4d0)
 facade(box,u+.20,height/2,.42,.038,height,.67,0x939799)
 }
 }
 if(mode===2){
 for(let j=0;j<count;j+=2){
 let h=Math.min(2,count-j)*floor
 facade(box,u,j*floor+h/2,.28,i%3===0?.51:.21,h,.51,i%3===0?0xadb0b3:0x798189)
 }
 }
 if(mode===3)facade(box,u,height/2,.26,.18,height,.4,metal)
 }
 for(let j=0;j<=count;j++){
 facade(box,0,j*floor-.34,.078,len,.67,.05,0x252e39)
 if((mode===1&&!axis)||j%2===0||mode===3)facade(box,0,j*floor,.27,len+.37,.16,.63,mode===1?0xadb1b2:silver)
 }
 }
 box(x,top+.26,z,w+1,.6,d+1,metal)
 box(x,top+.65,z,w+1.12,.18,d+1.12,silver)
 box(x,top+1.27,z,w*.58,1.7,d*.54,dark)
}
const windowMat=new T.MeshBasicMaterial({color:0xffe5b4})
// Satellite roof measurements, with estimated offsets south of the north row.
for(const side of [-1,1]){
 for(const depth of [38,110]){
 curtain(X+58*side,Z-depth,59.7,45,side===1?14:12,side===1?2:1,side===1?0:6)
 if(side<0){
 for(let i=-4;i<=4;i++){
 const z=Z-depth+5.35*i
 box(X-23,3,z,.79,6,.79,silver)
 box(X-31,3,z,.79,6,.79,silver)
 box(X-27,5.61,z,9,.68,.57,cement)
 }
 panel(X-32,2.68,Z-depth,.15,5.36,45,0x3b5266)
 block(X-33,Z-depth,2,45)
 box(X-27,6,Z-depth,11,.88,45,silver)
 }else{
 // Deep, two-storey aluminium surrounds on the east towers.
 for(let i=0;i<7;i++){
 const y=i*6+3
 for(let j=-2;j<=2;j++){
 let z=Z-depth+j*8.7
 for(let k of [-1,1]){
 box(X+27.44,y,z+k*4.23,1.37,5.96,.23,silver)
 box(X+27.44,y+k*2.86,z,1.37,.27,8.65,0xc5c8c9)
 }
 }
 }
 }
 }
 curtain(X+58*side,Z-172,side===1?59.7:59.5,43,5,3)
 for(let j=-2;j<=2;j++){
 box(X+side*27.76,7.5,Z-172+j*9.9,.95,15,.59,stone)
 }
 for(let h of [3,9,15])box(X+side*27.69,h,Z-172,1.62,.45,43.2,silver)
}
// Raised glazed link spans the passage between the two east buildings.
const linkZ=Z-141.5
for(let s of [-1,1]){
 box(X+42,8.2+s*2.12,linkZ,10.5,.34,18.2,silver)
 const panes=new T.Mesh(cube,new T.MeshPhongMaterial({color:0xa8d9ec,transparent:true,opacity:.37,depthWrite:false}))
 panes.scale.set(.075,4,18);panes.position.set(X+42+s*4.92,8.2,linkZ);scene.add(panes)
 for(let i=-6;i<=6;i++)box(X+42+s*5,8.2,linkZ+i*1.5,.16,4.2,.085,silver)
 for(let i=-2;i<=2;i++){
 box(X+42+s*5.13,8.2,linkZ+i*3.53,.22,5.27,.18,silver,0,0,i%2?.72:-.72)
 }
}
for(let x of [X+38,X+46])for(let k of [-1,1])box(x,3,linkZ+k*7,.68,6,.68,stone)
// Entrance forecourts. The old west-facing canopies are gone: CDS-1 and No. 5
// open south onto the lane, CDS-2 opens north onto the same lane. All doors
// are paired with the neighbouring building instead of the courtyard.
const warm=new T.MeshBasicMaterial({color:0xffe3b6})
function accent(x,y,b,w,h,d,material=warm,contact=false){
 const m=new T.Mesh(cube,material);m.position.set(x,y,b);m.scale.set(w,h,d);scene.add(m);lights.push(m);return m
}
const doorList=[
 {...doors.cds1,w:8.8,h:6.9,doorW:3.6,doorH:3.5,canopyW:12.4,canopyD:3.8,canopyY:7.15,foreW:16,foreD:5.0,style:'grand'},
 {...doors.cds2,w:8.0,h:6.2,doorW:3.2,doorH:3.2,canopyW:11.2,canopyD:3.4,canopyY:6.55,foreW:14,foreD:4.6,style:'grand'},
 {...doors.club,w:7.2,h:5.5,doorW:2.8,doorH:3.0,canopyW:10.4,canopyD:3.2,canopyY:5.85,foreW:14,foreD:4.6,style:'club'}
]
for(const d of doorList){
 const out=d.out, z=d.z, x=d.x, at=v=>z+out*v, ang=out>0?0:Math.PI
 const darkFrame=0x2f393e, frame=0xb9c0c2, warmMetal=d.style==='club'?0x9a7a52:0xbfc3c4
 // Slightly proud glazed portal with a warm recess behind it.
 box(x,d.h*.36,at(.05),d.w*.72,d.h*.68,.14,0x8a765b)
 box(x,d.h*.72,at(.05),d.w,d.h*.56,.16,0x273137)
 for(const s of [-1,1])box(x+s*d.w*.36,d.h*.34,at(.14),.5,d.h*.5,.08,0xc9a36a)
 for(const s of [-1,1]){
  box(x+s*(d.w/2+.05),d.h/2,at(.14),.3,d.h,.42,frame)
  box(x+s*(d.w/2+.05),.1,at(.2),.36,.2,.52,darkFrame)
 }
 box(x,d.h+.02,at(.15),d.w+.62,.34,.46,frame)
 box(x,d.h+.28,at(.2),d.w+.74,.08,.54,silver)
 for(const s of [-1,1])box(x+s*d.w*.27,d.h/2,at(.13),.1,d.h-.16,.25,darkFrame)
 const transom=d.style==='club'?2.85:3.85
 box(x,transom,at(.13),d.w-.12,.11,.24,frame)
 // Reflective glazing. The centre pair reads as closed glass doors.
 for(const s of [-1,1]){
  panel(x+s*d.w*.26,(d.h+transom)/2-.04,at(.2),d.w*.42,d.h-transom-.18,.07,0x5d7d89)
  panel(x+s*d.w*.26,transom*.72,at(.2),d.w*.42,transom-.5,.07,0x6b8792)
  panel(x+s*d.doorW*.26,d.doorH*.57,at(.24),d.doorW*.46,d.doorH*.9,.08,0x526f7b)
  box(x+s*d.doorW*.5,d.doorH*.53,at(.28),.075,d.doorH*.94,.1,frame)
  box(x+s*d.doorW*.48,d.doorH*.52,at(.32),.055,1.05,.065,0xd6b477)
  box(x+s*d.doorW*.44,d.doorH*.52,at(.34),.042,.95,.05,0xd6b477)
  box(x+s*d.doorW*.55,d.doorH*.53,at(.28),.075,d.doorH*.94,.1,frame)
 }
 box(x,d.doorH+.06,at(.27),d.doorW+.34,.16,.28,frame)
 box(x,.045,at(.72),d.doorW+1.2,.05,1.75,0x3d4143)
 // A warm interior threshold strip makes the entry legible after dark.
 accent(x,d.doorH+.03,at(.2),d.doorW-.35,.055,.08,warm)
 accent(x,d.doorH*.52,at(.1),d.doorW+.1,.07,.08,warm)
 // Thin, ribbed canopy like the CDS-1 reference; kept well clear of the lane.
 box(x,d.canopyY,at(d.canopyD/2+.24),d.canopyW,.2,d.canopyD,silver)
 box(x,d.canopyY+.13,at(d.canopyD/2+.24),d.canopyW+.08,.06,d.canopyD+.08,frame)
 box(x,d.canopyY-.02,at(d.canopyD+.25),d.canopyW,.3,.15,frame)
 box(x,d.canopyY-.02,at(d.canopyD+.34),d.style==='club'?3.5:4.7,.74,.1,0x144b43)
 sign(d.label,x,d.canopyY-.02,at(d.canopyD+.42),d.style==='club'?2.95:4.1,.55,null,'#fff8e6',ang)
 for(let i=-Math.floor(d.canopyW/1.35);i<=Math.floor(d.canopyW/1.35);i++){
  const u=x+i*(d.canopyW/(Math.floor(d.canopyW/1.35)*2))
  box(u,d.canopyY-.17,at(d.canopyD/2+.4),.085,.13,d.canopyD-.52,warmMetal)
 }
 accent(x,d.canopyY-.14,at(d.canopyD-.15),d.canopyW-.7,.045,.07,warm)
 for(const s of [-1,1]){
  const u=x+s*(d.w/2+1.15), v=at(d.canopyD-.55)
  box(u,d.canopyY/2,v,.28,d.canopyY,.28,frame)
  box(u,.16,v,.48,.32,.48,stone)
  block(u,v,.34,.34)
 }
 // A compact totem by the approach carries the name at eye level.
 // A compact totem sign to the right of the doors, on the forecourt edge.
 const tx=x+d.w/2+2.7, tz=at(2.35)
 box(tx,.95,tz,.16,1.9,.16,darkFrame)
 box(tx,1.38,tz,.9,.86,.12,0x0c5148)
 sign(d.label,tx,1.46,tz+out*.085,.78,.36,null,'#fff8e6',ang)
 sign('入口',tx,1.19,tz+out*.085,.66,.24,null,'#d8e9e3',ang)
 block(tx,tz,.24,.24)
 // Low planters flank the door, leaving the centre line clear.
 for(const s of [-1,1]){
  const px=x+s*(d.w/2+2.35), pz=at(1.35)
  box(px,.28,pz,2.3,.56,1.35,stone)
  box(px,.58,pz,2.16,.08,1.21,0x8b9188)
  for(let j=-1;j<=1;j++)shape(newShrub(),px+j*.68,.82,pz+j*.12,1.02,.72,.94,j%2?0x486840:0x5a7446)
  block(px,pz,2.15,1.2)
 }
 // Forecourt paving and a short light path to the north pavement.
 pave(x,z+out*(d.foreD/2+.35),d.foreW,d.foreD,0xb8b5ac,.161)
 for(const s of [-1,1])pave(x+s*(d.foreW/2-1),z+out*(d.foreD/2+.35),2.0,d.foreD,0x9a9c97,.163)
 for(let i=-2;i<=2;i++){
  const gx=x+i*2.35
  pole(gx,.165,at(d.foreD-.55),.16,.02,.16,dark)
  accent(gx,.18,at(d.foreD-.55),.11,.026,.11,0xfff0c2)
 }
 // Low bollard lights along the walkway, visible at night.
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const gz=at(1.2+i*1.45), gx=x+s*(d.doorW/2+1.05)
  pole(gx,.28,gz,.1,.5,.1,dark)
  accent(gx,.555,gz,.085,.045,.085,warm)
 }
 const lamp=new T.PointLight(0xffd8a0,0,16)
 lamp.position.set(x,4.4,at(2.6));scene.add(lamp);lights.push(lamp)
}
// Light stone walks link the lane, the two new CDS frontages and the bus drop.
pave(X+36,Z-84.2,70,3.0,0xcdc9bf,.163)
pave(X+36,Z-66.6,70,3.0,0xcdc9bf,.163)
pave(X+46,Z-146.7,34,3.8,0xcdc9bf,.163)
// Keep the bus drop -> CDS-1 south door line clear: the old hedge strip that
// used to sit across this lane has been removed with the west canopies.
pave(X,Z-104,208,191,0xb3b1ab)
pave(X,Z-141,208,11,0x8c908f,.134)
for(let s of [-1,1])for(let j=0;j<4;j++){
 const z=Z-86-j*9.2
 tree(X+s*16.4,z,1.08)
 lawn(X+s*16.4,z,3,8.6,0x5c7d49,.19)
 for(let k=-3;k<=3;k++)shape(rod,X+s*16.4,.42,z+k*1.13,2.46,.59,1.75,0x486b38)
}
lawn(X,Z-39,22,52,0x617f39,.175)
for(let s of [-1,1]){
 pave(X+s*15.5,Z-41,7,54,0xacaead,.149)
 box(X+s*11,.2,Z-40,.22,.18,52,stone)
 for(let i=0;i<7;i++){
 let z=Z-17-i*7.55
 box(X+s*12.2,.34,z,2.15,.53,6.8,cement)
 lawn(X+s*12.2,z,2.08,6.6,0x425934,.67)
 tree(X+s*12.25,z,.83+rnd()*.19)
 for(let k of [-1,1]){
 box(X+s*12.27+k*.37,1.4,z,.066,1.95,.07,bronze,k*.36)
 }
 for(let k=-4;k<=4;k++)shape(rod,X+s*12.2,.66,z+k*.68,1.4,.45,1,0x4d6435)
 if(i%2)bench(X+s*18,z)
 }
}
// Recessed circular forum and planted strips in IMG_5765.
const cx=X-7,cz=Z-121.0,rad=9.6
const base=new T.Mesh(new T.CylinderGeometry(rad,rad,.15,96),new T.MeshLambertMaterial({color:0xafa094}))
base.position.set(cx,-3.89,cz);scene.add(base)
for(let r of [3.2,5.9,8.8]){
 const rim=new T.Mesh(new T.RingGeometry(r-.067,r+.067,96),new T.MeshLambertMaterial({color:0x70615c}))
 rim.rotation.x=-pi/2;rim.position.set(cx,-3.805,cz);scene.add(rim)
}
for(let i=0;i<96;i++){
 const a=i*pi/48
 function segment(r,y,t,depth,color,length=r*pi/48+.02){
 box(cx+r*Math.sin(a),y,cz+r*Math.cos(a),length,t,depth,color,0,a)
 }
 segment(rad,-1.85,4,.23,stone)
 segment(rad,.2,.19,.45,silver)
 segment(rad,1.18,.059,.065,metal)
 if(i%2===0)segment(rad,.71,.91,.047,metal,.044)
 if(i>=37&&i<91){
 for(let j=0;j<4;j++)segment(7.45-j*.39,-3.52-j*.082,.56-j*.15,.4,0x8c8176)
 segment(8.52,-2.99,.26,2,stone)
 segment(7.55,-2.03,.05,.04,metal)
 if(i%2===0)segment(7.55,-2.47,.96,.05,metal,.041)
 }
}
for(let i=0;i<11;i++){
 const z=Z-118.2-i*1.32
 lawn(X+10.3,z,7+2.4*Math.cos(i*.48),1.31,[0x68753c,0x849140,0x596939,0x90984a][i%4],.19)
}
for(let i=0;i<7;i++){
 lawn(X-19.5,Z-119.6-i*1.8,3.1,1.72,i%2?0x617341:0x868f3f,.2)
}
for(let s of [-1,1]){
 for(let j=0;j<8;j++){
 const z=Z-138.0-j*2
 box(X+s*10.4,.36+j*.65,z,1.15,.51,1.59,0x5c644a)
 }
}
// 42 risers, 160 mm rise, two landings, side glass balustrades.
const stairZ=i=>Z-134.0-i*.4-Math.floor(i/14)*1.6
for(let j=0;j<42;j++){
 let h=.16*(j+1),z=stairZ(j),depth=j%14===13?2:.4
 box(X,.12+h/2,z-(depth-.4)/2,33,h,depth,0xbcbcb9)
 box(X,.11+h,z+.2,33,.036,.038,0xe2e1d9)
 for(let s of [-1,1]){
 if(j%2===0)pole(X+14*s,h+.59,z,.042,1.02,.042,metal)
 box(X+14*s,h+1.1,z-(depth-.4)/2,.075,.075,depth+.05,metal,0,0,depth===2?0:.38)
 }
}
box(X,3.48,Z-159.0,33,6.74,8,cement)
block(X,Z-176.0,36,25)
panel(X,11,Z-176.0,36,8.5,25,0x2d3844)
panel(X,17,Z-172.0,39,11,24,0x415668)
for(let i=-13;i<=13;i++){
 box(X+i*1.42,17,Z-159.89,.092,11,.24,dark)
 box(X+i*1.42,9.02,Z-163.41,.095,4.25,.19,metal)
}
for(let s of [-1,1]){
 box(X+19.5*s,17.2,Z-172.0,1.64,14.2,26.7,silver)
 box(X,17.2+s*6.4,Z-172.0,40.5,1.6,26.7,silver)
 box(X+12.9*s,8.7,Z-161.0,1.32,4.5,1.32,stone)
}
for(let j=0;j<12;j++){
 box(X-16+j*1.84,15.4,Z-159.84,1.79,7.59,.049,j<6?0x455865:0x363d47)
}
box(X,16,Z-159.83,38,.14,.11,dark)
for(let i=0;i<16;i++)box(X-18+i*2.4,24.76,Z-170.0,1.9,.86,4,metal)
// Moving strips follow the two west elevations seen in the evening video.
const ribbons=[]
const led=new T.MeshBasicMaterial({color:0xb0afff})
for(const [edge,z,len] of [[X-28.15,Z-38,45],[X-28.15,Z-110,45]]){
 for(let j=0;j<Math.round(len/1.38);j++){
 const f=new T.Mesh(cube,led)
 f.position.set(edge+.81,24,z-len/2+(j+.5)*len/Math.round(len/1.38))
 f.scale.set(.038,36,.079);scene.add(f);ribbons.push(f)
 }
}
return {cx,cz,rad,glassGeo,pavingGeo,grassGeo,illuminate(night,now){
 ribbons.forEach((f,i)=>{f.visible=night>.28;if(f.visible){
 let rise=.5+.5*Math.sin(i*.64+now*.0016)
 f.scale.y=12+24*rise;f.position.y=42-f.scale.y/2
 }})
}}
}

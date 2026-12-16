import * as T from 'three'
// World-space grain and paving joints. Fixed to the site as the camera moves.
export function surfaces(rnd){
 const daylight={value:1},wet={value:0},cloud={value:0},elapsed={value:0},sunDir={value:new T.Vector3()}
 const c=document.createElement('canvas');c.width=c.height=256
 const ctx=c.getContext('2d')
 for(let i=0;i<3300;i++){
 const a=rnd()*6.283,r=Math.sqrt(rnd())*(119+7*Math.cos(9*a)),x=128+r*Math.cos(a),y=128+r*Math.sin(a)
 ctx.fillStyle='hsl(70 12% '+(40+rnd()*40+(128-y)*.13)+'%)'
 ctx.beginPath();ctx.ellipse(x,y,rnd()*6+2,1+rnd()*2,a+rnd(),0,Math.PI*2);ctx.fill()
 }
 const map=new T.CanvasTexture(c)
 const foliage=new T.MeshLambertMaterial({map,alphaTest:.48,side:T.DoubleSide})
 const sprig=new T.PlaneGeometry()
 function material(code){
 let mat=new T.MeshLambertMaterial()
 mat.customProgramCacheKey=()=>code
 mat.onBeforeCompile=s=>{
 Object.assign(s.uniforms,{daylight,wet,cloud})
 s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <project_vertex>',`
 wp=(modelMatrix * instanceMatrix * vec4(position,1.)).xyz;
 #include <project_vertex>`)
 s.fragmentShader='uniform float wet,cloud,daylight; varying vec3 wp;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 if(wp.y<.22 && distance(wp.xz,vec2(628.,-760.))<9.6)discard;
 vec3 hp=fract(wp*vec3(79.14,53.33,82.76));
 hp+=dot(hp,hp.yzx+33.33);
 float grain=fract((hp.x+hp.y)*hp.z)-.5;
 ${code}
 #include <opaque_fragment>`)
 }
 return mat
 }
 const grass=material(`outgoingLight*=.96+grain*.46+.06*sin(wp.x*1.8)+.035*cos(wp.z*5.);`)
 const moisture=`
 vec3 eye=normalize(cameraPosition-wp);
 float grazing=pow(1.-abs(eye.y),3.);
 float film=wet*(.78+.12*sin(wp.x*3.+wp.z*.31)+.1*sin(wp.z*7.2)+grain*.13);
 outgoingLight=mix(outgoingLight,outgoingLight*.53+vec3(.42,.51,.61)*(.035+.37*grazing)*(.18+.82*daylight),film);
 `
 const asphalt=material('outgoingLight*=.94+grain*.26;'+moisture)
 const pavement=material(moisture+`
 vec2 p=wp.xz*vec2(1.1,2.2); p.x+=mod(floor(p.y),2.)*.5;
 vec2 gap=abs(fract(p+.5)-.5);
 vec2 aa=max(fwidth(p),vec2(.001));
 vec2 edge=1.-smoothstep(vec2(0.),aa*.8+vec2(.007),gap);
 float seams=max(edge.x,edge.y)*clamp(.08/max(aa.x,aa.y),.0,1.);
 outgoingLight*=1.-.37*seams+grain*.12+.045*sin(dot(floor(p),vec2(132.,15.7)));
 `)
 const glass=material(`
 vec3 dir=normalize(wp-cameraPosition);
 vec3 reflected=reflect(dir,normalize(inverseTransformDirection(normal,viewMatrix)));
 float sheen=smoothstep(-.22,.77,reflected.y);
 vec3 reflectedSky=mix(vec3(.047,.063,.079),vec3(.46,.61,.74),sheen);
 float fresnel=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
 outgoingLight=mix(outgoingLight*.72,reflectedSky*daylight*(1.-cloud*.48),.14+fresnel*.54);
 outgoingLight*=.94+.06*sin(30.*reflected.x+reflected.z*8.);
 `)
 const dome=new T.Mesh(new T.SphereGeometry(1350,40,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{daylight,cloud,elapsed,sunDir},
 vertexShader:'varying vec3 d; void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d; uniform float daylight,cloud,elapsed;uniform vec3 sunDir;
 float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float field(vec2 p){
 vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
 }
 void main(){
 vec3 v=normalize(d);float h=pow(max(.0,v.y),.55);
 vec2 p=v.xz/(max(v.y,0.)+.09)*2.15+elapsed*vec2(.012,.006);
 float n=.53*field(p)+.265*field(p*2.32)+.135*field(p*5.3)+.07*field(p*12.);
 vec3 col=mix(vec3(.83,.88,.9),vec3(.15,.43,.76),h);
 float sun=max(0.,dot(v,sunDir));
 col+=vec3(1.,.8,.51)*(pow(sun,17.)*.38+pow(sun,900.)*1.5);
 col=mix(col,vec3(.94,.95,1.),smoothstep(.55,.76,n)*h);
 col=mix(col,vec3(.59,.67,.75)*(.62+n*.54-cloud*.36),smoothstep(.0,.75,cloud));
 gl_FragColor=vec4(mix(mix(vec3(.08,.072,.086),vec3(.013,.022,.05),h),col,daylight),1.);
 #include <colorspace_fragment>
 }`}))
 return {wet,cloud,elapsed,sunDir,asphalt,grass,pavement,glass,sprig,foliage,daylight,dome}
}

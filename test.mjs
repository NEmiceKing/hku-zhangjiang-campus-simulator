import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {build} from 'esbuild'
const js=await build({stdin:{contents:fs.readFileSync('game.js','utf8')+'\n'+scenario.toString()+'\nscenario()',resolveDir:process.cwd()},bundle:true,write:false,loader:{'.jpg':'dataurl'}})
function scenario(){
 function check(ok,msg){if(!ok)throw Error(msg)}
 function tick(){transit();camera();ui()}
 function press(str){let b=[...panel.querySelectorAll('button')].find(b=>b.textContent.includes(str));check(b,str);b.click()}
 function walk(k,n){keys.add(k);for(let i=0;i<n;i++)move(.05);keys.clear();ui()}
 // Walk to a waypoint by facing it and pressing W. Stops if a door threshold
 // changes scene. Used for outdoor paths and lobby navigation.
 function go(tx,tz,tol=.9,max=900){
  for(let i=0;i<max&&Math.hypot(pos.x-tx,pos.z-tz)>tol;i++){
   yaw=Math.atan2(-(tx-pos.x),-(tz-pos.z));keys.add('w');move(.05);keys.clear()
   if(inside&&inside!==towerHall)break
  }
  ui();return Math.hypot(pos.x-tx,pos.z-tz)
 }
 function waitLift(){for(let i=0;i<240;i++)inside.tick(pos,.1);tick()}
 function walkToCar(){
  check(inside&&inside===towerHall,'in tower for lift')
  if(!inside.ready()){
   tick()
   if(!inside.ready()&&inside.car===inside.dest&&action){action();waitLift()}
  }
  yaw=-Math.PI/2;keys.add('w');for(let i=0;i<35&&!inside.inCar(pos);i++)move(.05);keys.clear();tick()
  check(inside.inCar(pos),'enter CDS-1 side lift')
 }
 function exitCar(){keys.add('s');for(let i=0;i<45&&inside.inCar(pos);i++)move(.05);keys.clear();tick();check(!inside.inCar(pos),'leave CDS-1 lift')}
 function climbUpper(direction){
  // direction +1 climbs the left flight to the next floor; -1 uses the right
  // flight to descend one floor.
  const sx=10.1,f0=towerHall.f
  if(direction>0){
   yaw=0;keys.add('w');for(let i=0;i<100&&pos.z>-3.65;i++)move(.05);keys.clear()
   check(pos.y>3*f0+1.2&&pos.y<3*f0+1.8,'up half landing '+pos.toArray())
   yaw=-Math.PI/2;keys.add('w');for(let i=0;i<60&&pos.x<sx+.85;i++)move(.05);keys.clear()
   yaw=Math.PI;keys.add('w');for(let i=0;i<80&&pos.z<.5;i++)move(.05);keys.clear();tick()
  }else{
   yaw=0;keys.add('w');for(let i=0;i<100&&pos.z>-3.65;i++)move(.05);keys.clear()
   check(pos.y>3*(f0-1)+1.2&&pos.y<3*(f0-1)+1.8,'down half landing '+pos.toArray())
   yaw=Math.PI/2;keys.add('w');for(let i=0;i<70&&pos.x>sx-.85;i++)move(.05);keys.clear()
   yaw=Math.PI;keys.add('w');for(let i=0;i<80&&pos.z<.5;i++)move(.05);keys.clear();tick()
  }
 }
 function liftB5(n){
  yaw=0;pos.x=8;pos.z=1;tick()
  if(!inside.ready()){action();waitLift()}
  walk('w',18);check(inside.inCar(pos),'enter B5 lift')
  inside.press(n-1);waitLift();check(pos.y===3*(n-1)&&inside.ready(),'B5 lift '+n)
  walk('s',24);check(!inside.inCar(pos),'exit B5 lift')
 }
 window.roomView=(i,x,z,angle)=>{lesson=null;enter(i<3?1:5);towerHall.f=i<3?Number(i>0):i-3;openRoom({id:i,name:i<3?spaces[i][0]:spaces[i][0].split(' · ')[1],x:0});if(x!=null){pos.set(x,0,z);yaw=angle};tick()}
 window.goClass=()=>{window.roomView(2);lesson=courses[0];t=570;tick()}
 window.night=()=>{t=1155;tick()}
 window.campus=()=>{pos.set(X,.16,Z-12);player.rotation.y=0;pitch=-.215;yaw=0;t=530;tick()}
 window.front=()=>{if(inside)leaveRoom();pos.set(X+58,.16,Z-82);yaw=0;pitch=-.05;t=560;tick()}
 window.previewTest=i=>{
  if(inside)leaveRoom()
  if(i<3){window.campus();weather.set(i)}
  if(i===3)enter(5)
  if(i===4){enter(1);pos.set(0,0,12.8);yaw=-1.4;pitch=-.2}
  if(i===5){enter(1);pos.set(2.6,0,6.65);inside.call();waitLift();pos.set(4.9,0,6.65);yaw=-Math.PI/2;pitch=.11;inside.tick(pos,0)}
  if(i===6){window.roomView(4);towerHall.f=1;sport=inside.gym.items[0];sport.start()}
  if(i===7){pos.set(11,.16,-6);yaw=1;pitch=.22}
  if(i===8){unlock(0);first=false;bike.s=72;pedal(0)}
  if(i>=9&&i<13){if(bike)park();window.roomView(4);towerHall.f=1;sport=inside.gym.items[[1,4,6,10][i-9]];sport.start()}
  if(i>=13){
   enter(1);towerHall.f=2;let [x,z,a]=[[-5.2,13.6,1.2],[-.8,21,1.32],[3.7,19.6,-.67],[0,4.4,0],[10.2,13.4,-1.35]][i-13]
   pos.set(x,6,z);yaw=a;inside.tick(pos,0)
  }
  tick()
 }
 window.passed=true
 try{
  check(fixed.flat().length===16,'schedule')
  check(doors.cds1.z===Z-87.5&&doors.cds2.z===Z-60.5&&doors.club.z===Z-150.5,'door facades')
  check(groundLayout.lift.bays.length===4&&groundLayout.lift.bays.includes(groundLayout.lift.activeBay),'4 lift bays per side')
  check(groundLayout.gates.pedestals.length===4,'gate pedestals')
  // ---- commute to campus ------------------------------------------------
  pos.set(6,.16,0);tick();action();press('07:15');tick();check(ride.dep===435,'boarding')
  action();tick();check(t===435,'departure');action();tick();check(arrived,'arrival')
  // Walk from the bus drop to the new south door of CDS-1.
  let r=go(675,-721.6,1.4);check(r<1.6,'drop to forecourt '+r)
  r=go(690,-722.4,1.2);check(r<1.4,'forecourt walk '+r)
  r=go(693,-724.6,.9);check(r<1.1,'at south door '+r)
  tick();check($('action').textContent.includes('进入 CDS-1'),'south door prompt')
  yaw=0;keys.add('w');for(let i=0;i<25&&!inside;i++)move(.05);keys.clear();tick()
  check(inside&&towerHall.id===1&&towerHall.f===0,'auto-enter CDS-1 south door')
  check(pos.z>16.5&&Math.abs(pos.y)<.01,'lobby spawn '+pos.toArray())
  check($('goal').textContent.includes('大堂')&&$('sub').textContent.includes('键盘墙'),'lobby HUD')
  // ---- ground floor: 1A small door right of the screen ------------------
  r=go(-6.5,15.4,1.3);check(r<1.6,'lobby to screen side '+r)
  r=go(-12.2,12.0,1.3);check(r<1.6,'to west side '+r)
  r=go(-13.4,9.45,.6);check(r<.8,'to 1A door '+r)
  tick();check($('action').textContent.includes('1A'),'1A prompt')
  yaw=Math.PI/2;keys.add('w');for(let i=0;i<25&&inside===towerHall;i++)move(.05);keys.clear();tick()
  check(inside!==towerHall&&door?.name==='1A'&&spaces[roomId][0]==='阶梯教室','1A small door -> lecture room')
  tick();check($('goal').textContent.includes('1A')&&$('sub').textContent.includes('返回大堂'),'1A room HUD')
  yaw=0;keys.add('s');for(let i=0;i<10;i++)move(.05);keys.clear();tick()
  check(inside===towerHall&&roomId===-1,'return from 1A')
  check(Math.abs(pos.x+13.2)<.5&&Math.abs(pos.z-9.45)<.5,'1A returns beside screen')
  {const bx=pos.x;keys.add('w');for(let i=0;i<8;i++)move(.05);keys.clear();tick()
   check(inside===towerHall&&pos.x>bx+.5,'1A exit faces the lobby, not the door')}
  // ---- ground floor: 展厅 and 1B doors ---------------------------------
  r=go(-8.5,17.0,.6);check(r<.8,'to 展厅 door '+r);tick();check($('action').textContent.includes('展厅'),'展厅 prompt')
  yaw=Math.PI;keys.add('w');for(let i=0;i<25&&inside===towerHall;i++)move(.05);keys.clear();tick()
  check(inside!==towerHall&&door?.name==='展厅','enter 展厅')
  yaw=0;keys.add('s');for(let i=0;i<10;i++)move(.05);keys.clear();tick();check(inside===towerHall,'return from 展厅')
  r=go(8.5,17.0,.6);check(r<.8,'to 1B door '+r);tick();check($('action').textContent.includes('1B'),'1B prompt')
  yaw=Math.PI;keys.add('w');for(let i=0;i<25&&inside===towerHall;i++)move(.05);keys.clear();tick()
  check(inside!==towerHall&&door?.name==='1B','enter 1B')
  yaw=0;keys.add('s');for(let i=0;i<10;i++)move(.05);keys.clear();tick();check(inside===towerHall,'return from 1B')
  // ---- ground floor: grand stair up to 2F and back down ----------------
  r=go(10.1,16.2,1.0);check(r<1.2,'to stair base '+r)
  yaw=0;keys.add('w');for(let i=0;i<90&&towerHall.f===0;i++)move(.05);keys.clear();tick()
  check(towerHall.f===1&&Math.abs(pos.y-3)<.05,'grand stair to 2F '+pos.toArray())
  check(pos.z<1.5,'arrived 2F corridor')
  yaw=-Math.PI/2;keys.add('w');for(let i=0;i<30&&pos.x<10.7;i++)move(.05);keys.clear()
  yaw=0;keys.add('w');for(let i=0;i<30&&towerHall.f===1&&pos.z>=-2;i++)move(.05);keys.clear();tick()
  check(towerHall.f===0&&Math.abs(pos.z-10.0)<.6&&Math.abs(pos.y-2.8)<.25,'2F stair back to atrium landing '+pos.toArray())
  yaw=Math.PI;keys.add('w');for(let i=0;i<80&&pos.z<16.3;i++)move(.05);keys.clear();tick()
  check(towerHall.f===0&&pos.y===0&&pos.z>16.0,'down grand stair to lobby')
  // ---- face gates, active lift, 2F -------------------------------------
  r=go(6.4,16.6,1.0);check(r<1.2,'clear stair base '+r)
  r=go(0,11.2,1.0);check(r<1.2,'to gates '+r);tick()
  check($('goal').textContent.includes('刷脸')||$('sub').textContent.includes('刷脸'),'gate HUD @'+pos.x.toFixed(1)+','+pos.z.toFixed(1)+' goal='+$('goal').textContent+' sub='+$('sub').textContent)
  yaw=0;keys.add('w');for(let i=0;i<28;i++)move(.05);keys.clear();inside.tick(pos,.016);tick()
  check(pos.z<8.35,'passed face gates into lift corridor '+pos.z)
  check(towerHall.gateState===true,'face scan verified')
  check($('goal').textContent.includes('8 台银色电梯'),'lift corridor HUD')
  r=go(2.35,6.65,.7);tick()
  check(towerHall.liftApproach(pos),'at active lift')
  check($('action').textContent.includes('呼叫电梯'),'call lift prompt')
  action();waitLift();check(towerHall.ready(),'lift doors open on 1F')
  walkToCar()
  check(towerHall.f===0,'car at ground')
  towerHall.selected=0;onkeydown({key:'r',repeat:false,preventDefault(){}});tick()
  check(towerHall.selected===1,'Q/R select floor')
  check($('action').textContent.includes('前往 2F'),'E confirm prompt')
  action();waitLift()
  check(towerHall.f===1&&towerHall.ready(),'lift to 2F f='+towerHall.f)
  check(Math.abs(pos.y-3)<.01&&Math.abs(pos.x-17.7)<.6,'arrived in 2F car '+pos.toArray())
  exitCar()
  check(towerHall.f===1&&Math.abs(pos.y-3)<.01,'exit lift on 2F')
  check($('place').textContent.includes('2F'),'2F place label')
  // The corridor wall right of the stairwell must be solid on 2F (no stray
  // stair teleport when walking north beside the lift).
  r=go(13.5,.5,.5);check(r<.7,'to 2F north wall '+r)
  yaw=0;keys.add('w');for(let i=0;i<12;i++)move(.05);keys.clear();tick()
  check(towerHall.f===1&&pos.z>0&&inside===towerHall,'2F wall right of stairs is solid')
  // ---- 2F classrooms, wrong room, attendance ---------------------------
  r=go(7.0,2.7,1.2);check(r<1.5,'2F corridor walk '+r)
  r=go(2.7,1.1,.8);check(r<1.0,'to 202 '+r);tick();check($('action').textContent.includes('202'),'202 prompt')
  action();tick();check(inside!==towerHall&&door?.name==='202'&&roomId===1,'enter 202')
  classroom();check(!panel.open&&!lesson,'wrong room cannot enroll')
  corridor();yaw=0
  r=go(0,1.3,1.0);check(r<1.2,'to 2B '+r)
  r=go(-2.7,1.0,.8);check(r<1.0,'at 2B '+r);tick();check($('action').textContent.includes('2B'),'2B prompt')
  action();tick();check(inside!==towerHall&&door?.name==='2B','enter 2B')
  tick();action();press('入座');tick();check(t===570,'lecture starts')
  action();press('随堂练习');press('B');press('起身');tick()
  check(records.COMP2119.includes('正确'),'attendance recorded')
  yaw=Math.PI;keys.add('w');for(let i=0;i<80&&inside!==towerHall;i++)move(.05);keys.clear();tick()
  check(inside===towerHall,'return to 2F corridor')
  // ---- window corridor + shared learning commons -----------------------
  r=go(-6.0,4.2,1.0);check(r<1.2,'to commons opening '+r)
  r=go(-6.0,17.2,1.0,350);check(r<1.5,'enter commons '+pos.toArray().map(v=>v.toFixed(1)))
  check(pos.z>16.0&&$('goal').textContent.includes('共享学习区'),'commons reached @'+pos.toArray().map(v=>v.toFixed(1)))
  r=go(-6.0,4.2,1.0,350);check(r<1.6,'back to corridor '+pos.toArray())
  // ---- upper stairs 2F -> 3F -> 2F -------------------------------------
  r=go(7.2,1.2,1.0);r=go(9.2,.55,.6);check(r<.8,'at 2F stairwell '+pos.toArray())
  climbUpper(1);check(towerHall.f===2&&Math.abs(pos.y-6)<.02,'climbed to 3F '+pos.toArray())
  r=go(9.2,.55,.6);check(r<.8,'at 3F up flight '+pos.toArray())
  climbUpper(1);check(towerHall.f===3&&Math.abs(pos.y-9)<.02,'climbed to 4F '+pos.toArray())
  r=go(11.0,.55,.6);check(r<.9,'at 4F down flight '+pos.toArray())
  climbUpper(-1);check(towerHall.f===2&&Math.abs(pos.y-6)<.02,'descended to 3F '+pos.toArray())
  r=go(7.2,1.2,1.0);r=go(11.0,.55,.6);check(r<.9,'at 3F down flight '+pos.toArray())
  climbUpper(-1);check(towerHall.f===1&&Math.abs(pos.y-3)<.02,'descended to 2F '+pos.toArray())
  // ---- 2F lift down to 1F, then 14F and back ---------------------------
  r=go(16.4,2.5,.7);tick();check(towerHall.liftApproach(pos),'2F lift approach')
  if(!towerHall.ready()){action();waitLift()}
  walkToCar();check(towerHall.f===1,'in 2F lift')
  towerHall.press(0);waitLift();check(towerHall.f===0&&towerHall.ready(),'lift down to 1F')
  exitCar();check(towerHall.f===0&&pos.z>5,'exited on 1F '+pos.toArray())
  // enter again and ride to 14F
  walkToCar();check(towerHall.f===0,'re-entered ground lift')
  tick()
  {const v=towerHall.carButtons[13].getWorldPosition(new T.Vector3()).project(cam);inside.click(cam,v.x,v.y)}
  tick();check(towerHall.dest===13,'clicked 14F button')
  waitLift();check(towerHall.f===13&&towerHall.ready(),'lift to 14F f='+towerHall.f)
  exitCar();check(towerHall.f===13&&Math.abs(pos.y-39)<.05,'exit at 14F')
  r=go(16.3,2.5,.7);tick();if(!towerHall.ready()){action();waitLift()}
  walkToCar();towerHall.press(0);waitLift();check(towerHall.f===0&&towerHall.ready(),'14F back to 1F')
  exitCar();check(towerHall.f===0,'back on 1F '+pos.toArray())
  // ---- exit CDS-1 through the south doors ------------------------------
  r=go(2.2,7.8,.9);r=go(0,10.6,1.0);check(r<1.3,'through gates to lobby '+pos.toArray())
  r=go(0,16.9,.5);check(r<.7,'to entrance '+pos.toArray().map(v=>v.toFixed(1)))
  tick();check($('action').textContent.includes('走出大楼'),'exit prompt @'+pos.x.toFixed(1)+','+pos.z.toFixed(1)+' yaw='+yaw.toFixed(2)+' action='+$('action').textContent)
  yaw=Math.PI;keys.add('w');for(let i=0;i<30&&inside;i++)move(.05);keys.clear();tick()
  check(!inside,'left CDS-1')
  check(distance(hall)<4.7,'outside south door '+pos.toArray())
  check(Math.abs(pos.z-(Z-84.4))<2,'south door exit position')
  // ---- walk around to Building 5 south door ----------------------------
  r=go(657,-724,1.4);check(r<1.6,'around CDS-1 west '+r)
  r=go(657,-778,1.4);check(r<1.6,'past CDS-1 north '+r)
  r=go(690,-781,1.2);check(r<1.4,'under link approach '+r)
  r=go(693,-786.4,.9);check(r<1.1,'at B5 south door '+r)
  tick();check($('action').textContent.includes('进入五号楼'),'B5 prompt')
  yaw=0;keys.add('w');for(let i=0;i<30&&!inside;i++)move(.05);keys.clear();tick()
  check(inside&&towerHall.id===5,'auto-enter B5 south door')
  // ---- B5 rooms, pool and gym (unchanged interior) ---------------------
  for(let i=3;i<=7;i++){
   liftB5(i-2);walk('a',74);walk('w',12);check(roomId===i,'floor '+i)
   if(i===4){
    pos.set(6,0,4.1);tick();action();sport.hit()
    for(let k=0;k<200;k++)sport.tick(.05,keys)
    check(sport.stats().includes('1 杆'),'pool');endSport()
    for(let item of inside.gym.items.slice(1)){
     pos.set(item.x,0,item.z+item.d+.3);tick();action();check(sport===item,'exercise '+item.name)
     if(item.name!=='跑步机')sport.hit()
     for(let j=0;j<40;j++)sport.tick(.05,keys)
     check(!sport.stats().startsWith('0'),'reps');endSport()
    }
   }
   corridor()
  }
  // ---- exit B5 and check the opposite CDS-2 door -----------------------
  pos.set(0,0,4.2);towerHall.f=0;tick();yaw=Math.PI;keys.add('w');for(let i=0;i<40&&inside;i++)move(.05);keys.clear();tick()
  check(!inside,'left B5 through south door')
  check(distance(club)<4.7,'outside B5 south door '+pos.toArray())
  pos.set(X+58,.16,Z-63.2);yaw=Math.PI;tick()
  check($('action').textContent.includes('CDS-2'),'CDS-2 prompt')
  action();check(panel.open&&panel.textContent.includes('CDS-2'),'CDS-2 info card');close()
  // ---- bike, return coach, timetable and day loop ----------------------
  for(let i=0;i<8;i++){let r0=room(i);check(!r0.blocked(...r0.spawn),'spawn '+i);check(!r0.blocked(r0.entry,r0.d/2-.68),'portal '+i)}
  for(let i of [0,1]){
   let [x,z]=racks[i];pos.set(x,.16,z);tick();action()
   check(wallet===2997-i*3,'fare')
   keys.add('w');for(let j=0;j<2300&&bike;j++)pedal(.1)
   keys.clear();check(!bike&&distance(racks[1-i])<2,'park')
  }
  pos.set(X,.16,Z-6);tick();action();press('12:45');tick();action();tick();action();tick()
  check(distance(stops[0])<3,'return coach')
  wallet=2;unlock(0);check(!bike&&wallet===2&&panel.open,'insufficient funds');close();wallet=3000
  t=480;tick();action();press('中巴');tick();check(ride.dep===489.5,'coaster')
  reset();t=435;pos.set(6,.16,0);tick();action();check(!panel.innerText.includes('07:15'),'missed');close()
  for(day=0;day<8;day++)check(today().length>=1&&today().length<=2,'day')
  day=0;reset();tick();window.passed=true
 }catch(e){window.err=e.stack||String(e);window.done=true}
 window.done=true
}
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1120,height:700}})
 p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(-1000))})
 p.on('pageerror',e=>console.error(e.stack))
 await p.setContent(fs.readFileSync('shell.html','utf8'))
 await p.addScriptTag({content:js.outputFiles[0].text})
 await p.waitForFunction(()=>window.done,null,{timeout:120000})
 const err=await p.evaluate(()=>window.err)
 if(err)throw Error(err)
 if(!await p.evaluate(()=>window.passed))throw Error('test failed')
 await p.screenshot({path:'/tmp/hku-home.png'})
 await p.evaluate(()=>window.campus())
 await p.waitForTimeout(420);await p.screenshot({path:'/tmp/hku-school.png'})
 await p.evaluate(()=>window.front())
 await p.waitForTimeout(420);await p.screenshot({path:'/tmp/hku-front.png'})
 await p.evaluate(()=>window.night())
 await p.waitForTimeout(480);await p.screenshot({path:'/tmp/hku-night.png'})
 await p.evaluate(()=>window.goClass())
 await p.waitForTimeout(420);await p.screenshot({path:'/tmp/hku-class.png'})
 for(let i of [0,1,2,3,4,5,6,7,8,9]){
  await p.evaluate(i=>i===8?window.roomView(3,4.1,7,0):i===9?window.roomView(4,-5.2,2.5,0):window.roomView(i),i)
  await p.waitForTimeout(220)
  await p.screenshot({path:'/tmp/cds'+i+'.png'})
 }
 for(let i=0;i<18;i++){
  await p.evaluate(i=>window.previewTest(i),i);await p.waitForTimeout(360)
  await p.screenshot({path:'/tmp/play'+i+'.png'})
 }
 await p.goto('file://'+process.cwd()+'/index.html')
 await p.waitForSelector('#time:not(:empty)',{timeout:5000})
 await p.waitForTimeout(400)
 {
  const html=await p.content()
  if(!html.includes('FACE ID')||!html.includes('WELCOME TO THE ATRIUM')||!html.includes('LIFT LOBBY')||!html.includes('KEYBOARD WALL')||!html.includes('CDS-2'))
   throw Error('offline build missing new lobby/entrance content')
 }
 await p.screenshot({path:'/tmp/hku-real.png'})
 await p.keyboard.press('v');await p.waitForTimeout(320)
 await p.screenshot({path:'/tmp/cds-player.png'})
 await p.keyboard.press('v')
 await p.keyboard.press('b')
 for(let i of [1,2,3,4,5,6,7,8,9]){
  await p.keyboard.press(String(i));await p.waitForTimeout(260)
  await p.screenshot({path:'/tmp/hku-arch'+i+'.png'})
 }
 await p.keyboard.press('0');await p.waitForTimeout(260)
 await p.screenshot({path:'/tmp/hku-arch10.png'})
 await p.keyboard.press('Escape')
 await p.keyboard.down('Shift');await p.keyboard.down('w')
 await p.getByText('候车 / 上车',{exact:false}).waitFor({timeout:15000})
 await p.keyboard.up('w');await p.keyboard.up('Shift')
 await p.keyboard.press('e')
 await p.getByText(/上车.*07:15/).first().click({timeout:3000})
 await p.waitForTimeout(500)
 await p.screenshot({path:'/tmp/hku-ride.png'})
 console.log('All scenarios passed')
}finally{await browser.close()}

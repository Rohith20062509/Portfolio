const read=(key,initial)=>{try{return JSON.parse(localStorage.getItem('rr3'+key))??initial}catch{return initial}}
function save(key,v){try{localStorage.setItem('rr3'+key,JSON.stringify(v))}catch{}}
const prefs={time:'auto',weather:'clear',lamp:true,neon:true,tint:'#ff55bf',motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,...read('prefs',{})}
let seen=new Set(read('seen',[])),toastTimer,weatherText='',condition='clear',weatherRefresh
if(read('seen',[]).includes('Badminton'))save('seen',read('seen',[]).map(v=>v==='Badminton'?'Tennis & badminton':v))
const categories=['About me','Projects','Skills','Experience','Education','Contact','Achievements','Desktop','Assistant','Cat','Tennis & badminton','Drawer','Arcade','Clock','Music','Window','Lamp']
function notify(msg){clearTimeout(toastTimer);$('#toast').textContent=msg;$('#toast').classList.add('visible');toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),3100)}
function discover(key){
 if(!categories.includes(key)||seen.has(key))return
 seen.add(key);save('seen',[...seen]);progress()
 if(seen.size===categories.length)notify('Room complete! Master explorer earned.')
}
function progress(){$('#progress').textContent=seen.size+' / '+categories.length}
progress()
const india=()=>new Date(Date.now()+19800000)
function lighting(){
 const h=india().getUTCHours(),phase=prefs.time==='auto'?(h===5||h===6?'sunrise':h>=7&&h<17?'day':h>=17&&h<19?'sunset':'night'):prefs.time
 day=['day','sunrise'].includes(phase)
 document.body.classList.toggle('day',day);room.dataset.phase=phase
 update($('#theme'),day?'moon':'sun',day?'Switch to night':'Switch to day')
 render(frame);save('prefs',prefs)
}
$('#theme').onclick=()=>{prefs.time=day?'night':'day';lighting();prime()}
lighting();setInterval(()=>{if(prefs.time==='auto')lighting()},60000)
async function weather(){
 clearTimeout(weatherRefresh);condition=prefs.weather
 if(condition!=='live')return
 weatherText='Checking Chennai…'
 try{
  const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude=13.08&longitude=80.27&current=temperature_2m,weather_code',{signal:AbortSignal.timeout(7000)})
  const {current}=await r.json(),w=current.weather_code
  if(prefs.weather!=='live')return
  condition=w>=95?'storm':w>=51?'rain':w>=2?'cloudy':'clear'
  weatherText='Chennai · '+Math.round(current.temperature_2m)+'°C · '+condition
 }catch{condition='clear';weatherText='Weather unavailable · Clear scene'}
 if($('#weatherText'))$('#weatherText').textContent=weatherText
 if(prefs.weather==='live')weatherRefresh=setTimeout(weather,900000)
}
weather()
const life=$('#life'),ctx=life.getContext('2d'),tau=2*Math.PI
let party=0,angle,co,si,t=0,look=[.5,.5],catUntil=0,catX=1.99,catY=-.54,activeTarget='',lastDraw=-100,lastCat=0
function project([x,y,z]){return [524+100*(x*co+y*si),462.1-84.45*(z-2.06)+53.555*(x*si-y*co)]}
function ellipse(x,y,w,h,fill,rot=0){
 ctx.beginPath();ctx.ellipse(x,y,w,h,rot,0,tau);ctx.fillStyle=fill;ctx.fill()
}
function ball(p,r,h,color,rot=0){
 const [x,y]=project(p),g=ctx.createRadialGradient(x-r*.32,y-h*.56,0,x,y,Math.max(r,h)*1.14)
 g.addColorStop(0,color);g.addColorStop(.66,color);g.addColorStop(1,'#281939')
 ellipse(x,y,r,h,g,rot)
}
function path(pts,col,width){
 ctx.beginPath();for(const p of pts)ctx.lineTo(...p)
 ctx.strokeStyle=col;ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=width;ctx.stroke()
}
function limb(a,b,r,col){path([project(a),project(b)],'#261d42',r+2);path([project(a),project(b)],col,r)}
function glow(p,r,color){
 const [x,y]=project(p),g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');ellipse(x,y,r,r,g)
}
function textAt(msg,x,y,size,color='#fff'){ctx.font='bold '+size+'px monospace';ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(msg,x,y)}
// All poses share the room's projection and the same character rig.
const clockSpot=[-.45,1.59,1.26], seatedAt=7.7
let replayOnce=false, morning=0, previousTick=null, bellAudio, lastTone=-1
const blend=(a,b,w)=>a.map((v,i)=>v+(b[i]-v)*w)
function ease(v,a,b){const k=Math.min(1,Math.max(0,(v-a)/(b-a)));return k*k*(3-2*k)}
function route(v,keys){
 for(let i=1;i<keys.length;i++){
  const [a,p]=keys[i-1],[b,q]=keys[i]
  if(v<=b)return blend(p,q,ease(v,a,b))
 }
 return keys.at(-1)[1]
}
function unlockBell(){
 if(morning>3.6||(!prefs.motion&&!replayOnce)||!window.AudioContext)return
 try{bellAudio??=new AudioContext();if(bellAudio.state==='suspended')bellAudio.resume().catch(()=>{})}catch{}
}
for(const event of ['pointerdown','keydown'])window.addEventListener(event,unlockBell,{passive:true})
function restartMorning(){
 replayOnce=true;morning=0;previousTick=null;lastTone=-1;unlockBell()
}
function morningTick(ms){
 if(!prefs.motion&&!replayOnce)morning=seatedAt
 else if(previousTick!==null)morning+=(ms-previousTick)/1000
 previousTick=ms
 const ringing=morning>=2&&morning<3.55
 if(ringing){
  if(!bellAudio)unlockBell()
  const n=Math.floor((morning-2)/.19)
  if(n!==lastTone&&bellAudio?.state==='running'){
   lastTone=n
   const a=bellAudio,o=a.createOscillator(),g=a.createGain(),s=a.currentTime
   o.frequency.value=n%2?990:1320
   g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.07,s+.01);g.gain.exponentialRampToValueAtTime(.0001,s+.12)
   o.connect(g);g.connect(a.destination);o.start(s);o.stop(s+.125)
  }
 }else if(morning>3.6&&bellAudio){bellAudio.close().catch(()=>{});bellAudio=null}
 const intro=morning<seatedAt
 if(!intro)replayOnce=false
 room.classList.toggle('waking',intro)
 targets.Music.b.hidden=intro
 const label=intro?'Skip intro':'Replay intro'
 if($('#replay').textContent!==label)$('#replay').textContent=label
}
function bedside(){
 const [x,y]=project(clockSpot),ring=morning>=2&&morning<3.55
 ctx.save();ctx.translate(x,y)
 ellipse(0,21,33,9,'#42243d88')
 if(ring){ctx.rotate(.12*Math.sin(52*morning));ctx.shadowColor='#ff682c';ctx.shadowBlur=24}
 for(const s of [-1,1]){
 path([[s*12,12],[s*17,19]],'#432436',5)
 ellipse(s*16,-17,12,7,'#ffb355',s*.47)
 if(ring)for(let i=0;i<3;i++)path([[s*32,-21+i*13],[s*(44+4*Math.sin(morning*30)),-30+i*20]],'#fff4a6',4)
 }
 path([[0,-17],[0,-24]],'#59344b',5);path([[-6,-24],[6,-24]],'#ffd681',5)
 ellipse(0,0,26,22,'#c64036');ellipse(0,0,22,18,'#ff794d');ellipse(0,0,19,16,ring?'#fff49b':'#fff2d4')
 path([[-8,-7],[0,1],[7,-9]],'#3a2437',3)
 if(ring){ctx.shadowBlur=0;ctx.font='bold 19px monospace';ctx.lineWidth=5;ctx.strokeStyle='#753421';ctx.textAlign='center';ctx.strokeText('RING!',-41,-37);textAt('RING!',-41,-37,19,'#fff6be')}
 ctx.restore()
}
// Side-swept hair and black T-shirt, drawn in the same coordinate system as the pose.
function face(position,tilt,sleep,headset,turn){
 const [x,y]=project(position)
 ctx.save();ctx.translate(x,y);ctx.rotate(tilt)
 const skin=ctx.createRadialGradient(-22,0,2,0,4,46)
 skin.addColorStop(0,'#ffb785');skin.addColorStop(.65,'#d88251');skin.addColorStop(1,'#873b2e')
 ellipse(0,-4,39,42,'#271a28')
 ellipse(-3,5,37,37,skin)
 ctx.save();ctx.translate(-6-10*turn,0);ctx.scale(.94-.16*turn,1)
 for(const s of [-1,1]){
  const u=s*15
  path([[u-8,-4],[u,-7],[u+8,-5]],'#3a2021',3.7)
  if(sleep)path([[u-6,5],[u,8],[u+6,5]],'#371c21',2.6)
  else{
   ellipse(u,5,7.3,5.2,'#ffebd7');ellipse(u-2,5,5.2,5.4,'#361b18')
   ellipse(u-2,5,3,3.8,'#1c121c');ellipse(u-3,3,1.55,1.55,'#fff')
   path([[u-7,4],[u-2,1],[u+5,2]],'#331a1b',1.6)
  }
 }
 path([[-3,9],[-5,13],[1,14]],'#ac5538',1.8)
 ctx.beginPath();ctx.moveTo(-15,23);ctx.bezierCurveTo(-9,15,8,15,15,23);ctx.quadraticCurveTo(0,20,-15,23);ctx.fillStyle='#482321';ctx.fill()
 path([[-10,25],[-4,27],[4,27],[11,24]],'#75332c',2.3)
 path([[-5,30],[3,30]],'#ee9a76',1.8)
 ctx.restore()
 const hair=ctx.createLinearGradient(-28,-47,23,8)
 hair.addColorStop(0,'#674453');hair.addColorStop(.34,'#352431');hair.addColorStop(.72,'#1d1520');hair.addColorStop(1,'#37233a')
 ctx.fillStyle=hair
 ctx.fill(new Path2D('M-39 -10 Q-51 -27 -29 -40 Q-6 -57 19 -46 C41 -46 48 -19 35 11 L24 16 Q20 -12 11 -20 Q-14 -1 -39 -10'))
 for(const d of ['M-41 -19 Q-12 -14 11 -37','M-36 -29 Q-16 -24 5 -41','M25 -39 Q38 -31 36 -15']){
  ctx.strokeStyle='#ebbba329';ctx.lineWidth=2.5;ctx.stroke(new Path2D(d))
 }
 ellipse(30,11,8,10,'#d5794a');ellipse(31,12,4,6,'#a24c36')
 // Turn away from the viewer toward the screens along the left wall.
 if(headset>0){
  ctx.save();ctx.globalAlpha=headset
  ellipse(-1,-3,39,44,hair)
  ellipse(-20,14,19,21,skin)
  ellipse(-3,-7,41,39,hair)
  ellipse(4,13,32,26,hair)
  path([[-35,-21],[-22,-30],[-7,-33]],'#91676466',2)
  ctx.restore()
  ctx.globalAlpha=headset
  ctx.beginPath();ctx.arc(0,-4,43,Math.PI,2*Math.PI);ctx.strokeStyle='#171529';ctx.lineWidth=8;ctx.stroke()
  ctx.strokeStyle='#ffc276';ctx.lineWidth=2;ctx.stroke()
  ctx.translate(-34,0);ellipse(26,8,15,22,'#1b1931');ellipse(26,8,11,17,'#ef9654');ellipse(26,8,8,13,'#413250')
  path([[23,5],[29,8],[23,11]],'#ffdd99',2)
 }
 ctx.restore()
}
// Local coordinates on the rear of the reclining seat.
function gamingChair(){
 const [x,y]=project([-.09,-.42,.86])
 ctx.save();ctx.translate(x,y);ctx.transform(si,-.535*co,-.12*co,.844-.065*si,0,0)
 const shell=new Path2D('M-49 0 Q-63 -25 -51 -70 L-63 -104 Q-65 -118 -46 -130 L-34 -167 Q-30 -178 -18 -178 L18 -178 Q30 -178 34 -167 L46 -130 Q65 -118 63 -104 L51 -70 Q63 -25 49 0 Q0 11 -49 0Z')
 const body=ctx.createLinearGradient(-64,0,64,0)
 ;['#101225','#514b68','#282637','#101323','#34354c','#181829'].forEach((c,i)=>body.addColorStop(i/5,c))
 ctx.save();ctx.translate(-15,-9);ctx.fillStyle='#151426';ctx.fill(shell);ctx.strokeStyle='#504669';ctx.lineWidth=4;ctx.stroke(shell);ctx.restore()
 ctx.fillStyle=body;ctx.fill(shell);ctx.lineWidth=4;ctx.strokeStyle='#101120';ctx.stroke(shell)
 for(const s of [-1,1]){
  ctx.save();ctx.scale(s,1)
  path([[38,-5],[44,-40],[39,-72],[54,-107],[37,-128],[25,-163]],'#7e3728',8)
  path([[39,-7],[46,-41],[40,-72],[55,-107],[38,-129],[26,-163]],'#ff965c',4)
  ctx.fillStyle='#09091a';ctx.beginPath();ctx.roundRect(6,-126,24,14,6);ctx.fill();ctx.strokeStyle='#77748a';ctx.lineWidth=2;ctx.stroke()
  path([[26,-20],[29,-66],[23,-96]],'#6d677e',1.4)
  ctx.restore()
 }
 ctx.fillStyle='#181928';ctx.beginPath();ctx.roundRect(-28,-171,56,31,10);ctx.fill()
 path([[-12,-160],[0,-150],[12,-160]],'#ffb674',4)
 path([[-22,-50],[0,-41],[22,-50]],'#45435a',3)
 ctx.restore()
}
const photoPoint=[-2.32,1.94,2.18], framed=new Image()
framed.src=read('frameImage','frame.webp')
function framePicture(){
 const [x,y]=project(photoPoint)
 ctx.save();ctx.translate(x,y);ctx.transform(Math.max(.55,si),-.48*co,.06,.87,0,0)
 ctx.fillStyle='#2e1622';ctx.fillRect(-47,-49,94,107)
 ctx.fillStyle='#dd935c';ctx.fillRect(-43,-50,89,103)
 ctx.fillStyle='#fff0cd';ctx.fillRect(-38,-45,79,92)
 if(framed.naturalWidth){
  const w=framed.naturalWidth,h=framed.naturalHeight,d=Math.min(w,h)
  ctx.drawImage(framed,(w-d)/2,(h-d)/2,d,d,-34,-41,71,76)
 }
 ctx.restore()
}
function photoPanel(){
 modal('My photo frame','user','<img id="framePreview" alt="Framed photograph"><div class="choices"><button id="changeFrame">Choose photo</button><button id="restoreFrame">Restore original</button></div><input hidden type="file" id="photoFile" accept="image/jpeg,image/png,image/webp"><p id="frameNote" role="status">Photo changes stay in this browser. Other visitors see the original.</p>','photoPanel')
 const preview=$('#framePreview'),input=$('#photoFile'),note=$('#frameNote')
 preview.src=framed.src
 $('#changeFrame').onclick=()=>input.click()
 $('#restoreFrame').onclick=()=>{save('frameImage',null);framed.src=preview.src='frame.webp';note.textContent='Original photo restored.'}
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return
  try{
   const b=await createImageBitmap(file),c=document.createElement('canvas')
   const f=Math.min(1,900/Math.max(b.width,b.height))
   c.width=Math.round(b.width*f);c.height=Math.round(b.height*f)
   c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close()
   const data=c.toDataURL('image/jpeg',.9)
   framed.src=preview.src=data;save('frameImage',data)
   note.textContent=read('frameImage','')===data?'Saved in this browser only.':'Preview only. Your browser could not save the photo.'
  }catch{note.textContent='Try a JPG, PNG or WebP image.'}
 }
}
function shirt(a,b,width){
 const [x,y]=project(a),[u,v]=project(b),len=Math.hypot(x-u,y-v)
 ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v-y,u-x))
 const shape=new Path2D();shape.roundRect(-width/2,-width/2,len+width,width,width/2)
 ctx.strokeStyle='#461932';ctx.lineWidth=2;ctx.stroke(shape);ctx.clip(shape)
 ctx.fillStyle='#101018';ctx.fill(shape)
 const shade=ctx.createLinearGradient(0,-width/2,0,width/2)
 shade.addColorStop(0,'#6f6583');shade.addColorStop(.16,'#292735');shade.addColorStop(.66,'#111119');shade.addColorStop(1,'#07070c')
 ctx.fillStyle=shade;ctx.fill(shape);ctx.restore()
}
function developer(){
 const m=morning,desk=Math.max(0,m-seatedAt),cycle=desk%27
 const stretch=Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,(cycle-18)/3))))
 const sip=Math.sin(Math.PI*ease(cycle,8,11))
 const sit=ease(m,2.4,3.17),reach=ease(m,3,3.55)*(1-ease(m,3.65,4.15))
 const rise=ease(m,4,5),walk=ease(m,5,7.1),settle=ease(m,7,7.7)
 const step=Math.sin(walk*6*Math.PI)*Math.sin(walk*Math.PI)
 const hip=route(m,[[0,[1,1,1.36]],[2.4,[1,1,1.36]],[3.2,[1.03,1.53,1.35]],[4,[.98,1.46,1.35]],[5,[-.08,.93,1]],[7.1,[-.72,-.42,1]],[7.7,[-.71,-.46,1.03]]])
 hip[2]+=.07*Math.abs(step)
 const at=(x,y,z)=>[hip[0]+x,hip[1]+y,hip[2]+z]
 const breath=.025*Math.sin(t*3)
 const head=blend(at(0,.94,.22+breath),at(-.12-.08*reach-.14*sip+.17*stretch,0,1.17+breath-.16*reach-.1*sip),sit)
 head[0]-=.23*settle
 head[1]-=.06*settle
 head[2]+=.1*settle
 const chest=blend(hip,head,.53)
 ctx.save()
 // Occlude the lower legs behind the near edge of the mattress as he steps off.
 if(m>4.36&&m<7.7){
  const cover=ease(m,4.36,4.99)
  ctx.beginPath();ctx.rect(0,0,1048,926)
  let first=true
  for(const p of [[.4,-1.34,1.1],[.4,1.35,1.1],[2.8,1.35,1.1],[2.8,-1.34,1.1]]){
   const [x,y]=project(p);if(first)ctx.moveTo(x,y+(1-cover)*135);else ctx.lineTo(x,y+(1-cover)*135);first=false
  }
  ctx.closePath();ctx.clip('evenodd')
 }
 if(rise>0)ellipse(...project([hip[0],hip[1],.05]),42,16,'#24142a55')
 for(const s of [-1,1]){
 const foot=route(m,[[0,at(s*.15,-.91,-.05)],[3,at(s*.15,-.91,-.05)],[4.3,[.11,.99+s*.19,.46]],[5,at(-.1,s*.17,-.86)],[7,at(-.1,s*.17,-.86)],[7.7,at(-.73,s*.23,-.91)]])
 foot[0]+=s*step*.2;foot[1]+=s*step*.28;foot[2]+=.14*Math.max(0,s*step)
 const knee=blend(hip,foot,.49);knee[0]-=(.1+.23*settle)*sit;knee[2]+=.13+.32*settle
 limb(hip,knee,27,'#263154');limb(knee,foot,22,'#364264');ball(foot,18,10,'#f6dbc1')
 }
 shirt(hip,chest,68+breath*50)
 for(const s of [1,-1]){
 const shoulder=blend(chest,head,.1);shoulder[0]+=.23*s*(1-sit);shoulder[1]+=s*.27*sit
 let hand=blend(at(s*.3,.33,.23),at(-.22+s*step*.29,s*.4,.04),sit)
 if(s===-1)hand=blend(hand,[-.45,1.59,1.55],reach)
 const drink=s===-1?sip:0
 hand=blend(hand,[-1.82+.61*drink+.79*stretch,-.62+s*(.28+.51*stretch),1.48+.6*drink+1.44*stretch+.029*Math.sin(t*14+s)],settle)
 const elbow=blend(shoulder,hand,.49);elbow[2]-=.17*sit-.09*reach;elbow[1]+=s*.09;elbow[0]+=.17*settle;elbow[2]-=.09*settle
 limb(shoulder,elbow,19,'#d58255');limb(elbow,hand,17,'#d58255');shirt(shoulder,blend(shoulder,elbow,.56),26)
 if(s===-1)limb(blend(elbow,hand,.68),blend(elbow,hand,.72),18,'#261c29')
 ball(hand,10,10,'#e59563')
 if(drink>.02){const [x,y]=project(hand);ctx.fillStyle='#ffac68';ctx.fillRect(x-10,y-19,22,20);ellipse(x+1,y-19,11,4,'#592d3d')}
 }
 ctx.restore()
 face(head,(1-sit)*.94-reach*.22,m<2.48||t%4.1>3.96,ease(m,7.15,7.7),sit*.38+settle*.62)
 if(m<2.25){const [x,y]=project(head);for(let i=0;i<3;i++)textAt('z',x+26+i*11,y-38-13*i+4*Math.sin(t*3+i),15+i*4)}
 if(m>=6.5)gamingChair()
}
function kitten(){
 const awake=performance.now()<catUntil||morning>=2&&morning<5
 const dx=morning<7.7?2.16:awake?Math.min(2.31,Math.max(1.05,1.7+(look[0]-.5)*2.1)):1.99
 const dy=morning<7.7?-.58:awake?Math.max(-.87,Math.min(.43,.28-(look[1]-.44)*2.8)):-.54
 const surfaceHeight=1.13
 const moving=Math.hypot(dx-catX,dy-catY)>.06
 const k=prefs.motion?.049:1;catX+=(dx-catX)*k;catY+=(dy-catY)*k
 const x=catX,y=catY,h=surfaceHeight+(awake?.35:.19)
 ellipse(...project([x,y,Math.min(1.45,surfaceHeight)]),46,17,'#2f164650')
 if(awake&&performance.now()-lastCat<2000)textAt('♥',...project([x-.2,y-.14,2.35]),23,'#ff749a')
 const tail=[x+.23,y+.07,h]
 path([project(tail),project([x+.46,y+.07,h+.08]),project([x+.48,y+.02,h+.18+.13*Math.sin(t*3)])],'#d17e46',11)
 for(let j=0;j<4;j++)ball([x+(j%2?-.19:.19),y+(j<2?.13:-.13),surfaceHeight+.06+(moving?.065*Math.sin(t*18+j):0)],9,awake?15:7,'#ffc483')
 ball([x,y,h],37,23+Math.sin(t*2),'#e69553',.28)
 const [u,v]=project([x-.21,y-.14,h+(awake?.25:.13)])
 for(const sign of [-1,1]){
 ctx.beginPath();ctx.moveTo(u+sign*24,v-8);ctx.lineTo(u+sign*20,v-33);ctx.lineTo(u+sign*3,v-15);ctx.fillStyle='#ffac60';ctx.fill()
 }
 ellipse(u,v,26,22,'#ffaf65');ellipse(u,v+9,13,8,'#ffe1b1')
 for(const sign of [-1,1]){
 const a=u+sign*11
 if(awake)ellipse(a+(look[0]-.5)*6,v+(look[1]-.5)*5,3,5,'#231932')
 else path([[a-4,v+1],[a,v+3],[a+4,v+1]],'#4c2836',2.2)
 }
 ellipse(u,v+6,3,2,'#804143')
 if(!awake)textAt('z',u+23,v-29+Math.sin(t)*4,17)
 moveHit('Cat',[x-.15,y-.12,h+.12])
}
function decor(){
 const [gx,gy]=project([1.78,.67,1.24])
 ctx.save();ctx.translate(gx,gy);ctx.rotate(-.36)
 ctx.beginPath();ctx.roundRect(-33,-15,66,30,8);ctx.fillStyle='#211d3d';ctx.fill()
 ctx.fillStyle='#6947b5';ctx.fillRect(-16,-10,32,20)
 path([[-28,0],[-20,0]],'#8ce7fe',3);path([[-24,-4],[-24,4]],'#8ce7fe',3)
 ellipse(23,3,3,3,'#fb8aaa');ellipse(27,-4,3,3,'#ffc663')
 for(let i=0;i<4;i++){ctx.fillStyle='#8affcd';ctx.fillRect(-11+i*6,3-i*3,5,4)}
 ctx.restore()
 if(party>performance.now()){
 for(let i=0;i<50;i++){
 const px=(i*197)%940+50,py=(i*121+t*110)%880
 textAt(['{ }','★','01','+'][i%4],px,py,19,['#ff82cd','#ffca59','#74e4fc'][i%3])
 }
 }
 const [x,y]=project([-1.98,2.83,3.56]),now=india()
 ctx.save();ctx.translate(x,y);ctx.transform(Math.max(.46,co),si*.53,0,1,0,0)
 ellipse(0,0,41,41,'#352556');ellipse(0,0,35,35,'#ffdfbf')
 for(let i=0;i<12;i++)ellipse(29*Math.cos(i*tau/12),29*Math.sin(i*tau/12),1.7,1.7,'#54365b')
 for(const [a,r] of [[(now.getUTCHours()+now.getUTCMinutes()/60)/12,17],[now.getUTCMinutes()/60,25]])path([[0,0],[Math.sin(tau*a)*r,-Math.cos(tau*a)*r]],'#32213d',4)
 ctx.restore()
 const [u,v]=project([-2.84,-2.62,2.52])
 ctx.save();ctx.translate(u,v);ctx.rotate(.25);path([[0,16],[0,70]],'#ffb896',6);path([[0,52],[0,78]],'#2c2546',9)
 ellipse(0,0,19,30,'#38305d');ctx.strokeStyle='#77e7d1';ctx.lineWidth=4;ctx.stroke()
 for(let i=-2;i<3;i++){path([[i*5,-21],[i*5,21]],'#beb6f7',1);path([[-13,i*8],[13,i*8]],'#beb6f7',1)}
 ctx.restore()
 const [bx,by]=project([-2.8,-2.33,2.23])
 ellipse(bx,by,11,11,'#d4ee48')
 path([[bx-7,by-7],[bx-3,by],[bx-6,by+8]],'#fffde8',1.9)
 path([[bx+7,by-7],[bx+3,by],[bx+6,by+8]],'#fffde8',1.9)
 const [a,b]=project([-1.84,-1.82,1.68+.035*Math.sin(t*3)])
 ellipse(a,b+24,15,12,'#dad2ff');ctx.fillStyle='#e6dcff';ctx.beginPath();ctx.roundRect(a-23,b-17,46,36,13);ctx.fill()
 ctx.fillStyle='#1f1c4a';ctx.beginPath();ctx.roundRect(a-18,b-10,36,22,8);ctx.fill()
 for(const j of [-1,1])ellipse(a+8*j,b,3,Math.sin(t*3)>.97?1:5,'#66fff2')
 path([[a,b-17],[a,b-26]],'#e6dcff',3);ellipse(a,b-27,4,4,'#ff87c9')
}
function windowFX(){
 ctx.save();ctx.beginPath()
 for(const p of [[-1,2.59,1.52],[2.4,2.59,1.52],[2.4,2.59,4.15],[-1,2.59,4.15]])ctx.lineTo(...project(p))
 ctx.closePath();ctx.clip();cityLights()
 const phase=room.dataset.phase
 ctx.fillStyle=phase==='sunrise'?'#ffc1707d':phase==='sunset'?'#ff623788':condition!=='clear'?'#26305650':'#ffffff00'
 ctx.fillRect(0,0,1048,925)
 if(['rain','storm'].includes(condition)){
 for(let i=0;i<155;i++){
 const p=project([-1+(i*.735)%3.4,2.59,4.15-((i*.493+t*2.8)%2.63)])
 path([p,[p[0]-4,p[1]+13]],'#d5f4ffac',1.5)
 }
 for(let j=0;j<22;j++){
 const d=(j*.317+t*(.04+.01*(j%6)))%1
 const [x,y]=project([-.94+(j*.739)%3.25,2.6,4.15-d*2.62])
 path([[x,y-19],[x,y]],'#daeaff44',2);ellipse(x,y,2.2,3.5,'#def6ffa6')
 }
 if(condition==='storm'&&t%8<.18)path([[782,129],[760,213],[792,208],[738,313]],'#ffffff',5)
 }
 ctx.restore()
 if(!live){
 if(!prefs.lamp){
 const [lx,ly]=project([-.8,2.12,1.69])
 ctx.beginPath();ctx.moveTo(lx-26,ly-26);ctx.lineTo(lx+26,ly-26);ctx.lineTo(lx+41,ly+19);ctx.lineTo(lx-41,ly+19);ctx.fillStyle='#826c94';ctx.fill()
 ellipse(lx,ly-26,26,13,'#665372');ellipse(lx,ly+19,41,20,'#77618c')
 }
 glow([-.78,1.91,1.68],136,prefs.lamp?'#ffbb432e':'#150d36ee')
 glow([-2.87,-1.98,3.37],114,prefs.neon?prefs.tint+'28':'#180f3afc')
 if(!prefs.neon){glow([-2.87,-1.98,3.37],100,'#160c30fc')}
 else{ctx.save();ctx.globalCompositeOperation='color';glow([-2.87,-1.98,3.37],120,prefs.tint+'48');ctx.restore()}
 }
}
function cityLights(){
 for(let j=0;j<12;j++){
 const p=project([-.83+(j*.433)%3.05,2.59,3.38+(j*.69)%.6])
 ellipse(...p,1.5,1.5,day?'#fff4cb66':'rgba(255,244,211,'+(.52+.45*Math.sin(t*1.7+j))+')')
 }
}
const targets={}
function hit(name,pos,action,size=8){
 const b=document.createElement('button');b.className='object';b.setAttribute('aria-label',name);b.style.width=size+'%';b.style.height=size*1.12+'%'
 b.onclick=()=>{discover(name);action()};room.append(b);targets[name]={b,pos}
}
function moveHit(name,p){targets[name].pos=p}
hit('Replay wake-up',clockSpot,restartMorning,6)
$('#replay').onclick=()=>{if(morning<seatedAt){morning=seatedAt;previousTick=null}else restartMorning()}
hit('Cat',[2,-.54,1.5],()=>{lastCat=performance.now();catUntil=lastCat+12500;notify('Mochi is awake! Move your pointer around the bed.')},12)
hit('Arcade',[1.78,.67,1.24],()=>arcade(),7)
hit('Assistant',[-1.84,-1.82,1.68],()=>ask(),8)
hit('Clock',[-1.98,2.83,3.56],()=>notify(india().toISOString().slice(11,19)+' IST · Chennai'))
hit('Tennis & badminton',[-2.84,-2.62,2.36],()=>openPage('About me'),7)
hit('Drawer',[-1.54,-1.85,.77],()=>drawer(),8)
hit('Lamp',[-.8,2.12,1.67],()=>{prefs.lamp=!prefs.lamp;lighting()})
hit('Window',[1.22,2.62,3.22],()=>settings(),15)
hit('Photo frame',photoPoint,photoPanel,8)
hit('Music',[-1.06,-.52,2.3],()=>music(),9)
hit('Desktop',[-2.28,.65,2.05],()=>boot(),10)
hit('Contact',[.24,-1.83,.44],()=>openPage('Contact'),10)
hit('Projects',[-2.28,-.76,2.05],()=>boot(),11)
hit('Education',[-2.52,.83,3.45],()=>openPage('Education'),11)
hit('Achievements',[-2.54,-.48,3.56],()=>openPage('Achievements'),7)
hit('Skills',[-2.87,-1.9,3.37],()=>openPage('Skills'),8)
hit('Experience',[-1.83,1.34,1.55],()=>openPage('Experience'),6)
room.addEventListener('pointermove',e=>{const b=room.getBoundingClientRect();look=[(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]})
function animate(ms){
 requestAnimationFrame(animate)
 if(document.hidden||dialog.open||$('#os')&&!$('#os').hidden||!live&&(!scene.complete||!scene.naturalWidth)){previousTick=null;return}
 if(ms-lastDraw<(prefs.motion||replayOnce?25:100))return
 morningTick(ms)
 lastDraw=ms;t=prefs.motion?ms/1000:0
 const w=Math.min(2640,Math.round(room.clientWidth*Math.max(2,devicePixelRatio)))
 if(life.width!==w){life.width=w;life.height=Math.round(w*97/110);if(live)draw3d()}
 ctx.setTransform(w/1048,0,0,w/1048,0,0);ctx.clearRect(0,0,1048,926)
 angle=(45+(frame-6)*4)*Math.PI/180;co=Math.cos(angle);si=Math.sin(angle)
 windowFX();decor();miniature();framePicture();bedside();if(morning<6.5)gamingChair();developer();kitten()
 for(const {b,pos} of Object.values(targets)){
 const [x,y]=project(pos);b.style.left=x/10.48+'%';b.style.top=y/9.242+'%'
 }
}
document.addEventListener('visibilitychange',()=>previousTick=null)
requestAnimationFrame(animate)
surface.addEventListener('webglcontextlost',()=>{program=null;mode3d(false)})
if(read('live',false)&&document.createElement('canvas').getContext('webgl2'))mode3d(true)

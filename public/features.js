function modal(name,icon,html,style=''){
 dialog.className=style;$('#heading').innerHTML=icons[icon]+name;$('article').innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;$('#close').focus()
}
function settings(){
 modal('Room settings','sliders-horizontal',`
 <h3>Atmosphere</h3>
 <label>Time in Chennai<select id="phase"><option value="auto">Automatic · IST</option><option value="sunrise">Sunrise</option><option value="day">Day</option><option value="sunset">Sunset</option><option value="night">Midnight</option></select></label>
 <label>Outside the window<select id="sky"><option value="clear">Clear</option><option value="rain">Rain</option><option value="storm">Thunderstorm</option><option value="live">Live · Chennai</option></select></label>
 <small id="weatherText"></small><a class="credit" href="https://open-meteo.com/" target="_blank" rel="noopener">Weather by Open-Meteo</a>
 <h3>Lighting</h3>
 <label>Bedside lamp<input type="checkbox" id="lamp"></label>
 <label>Neon lights<input type="checkbox" id="neon"></label>
 <label>RGB accent<input type="color" id="tint"></label>
 <h3>Display</h3><label>Continuous 3D rotation<input id="live" type="checkbox"></label>
 <small id="modeInfo"></small>
 <label>Character and weather animation<input id="motion" type="checkbox"></label>
 <button class="primary" id="done">Back to room</button>`,'options')
 for(const key of ['lamp','neon','motion']){
 const el=$('#'+key);el.checked=prefs[key];el.onchange=()=>{prefs[key]=el.checked;lighting()}
 }
 $('#tint').value=prefs.tint;$('#tint').oninput=e=>{prefs.tint=e.target.value;lighting()}
 $('#phase').value=prefs.time;$('#phase').onchange=e=>{prefs.time=e.target.value;lighting();prime()}
 $('#sky').value=prefs.weather;$('#weatherText').textContent=prefs.weather==='live'?weatherText:''
 $('#sky').onchange=e=>{prefs.weather=e.target.value;save('prefs',prefs);weather();$('#weatherText').textContent=prefs.weather==='live'?weatherText:''}
 const mode=$('#live'),info=$('#modeInfo')
 mode.checked=live
 info.textContent=live?'Live geometry with dynamic lighting.':'High-resolution Blender views · 13 angles'
 mode.onchange=async()=>{mode.disabled=true;info.textContent='Loading…';await mode3d(mode.checked);mode.checked=live;save('live',live);mode.disabled=false;info.textContent=live?'Live geometry with dynamic lighting.':gpu?'Rendered views active.':'Rendered views active. Continuous rotation requires WebGL 2.'}
 $('#done').onclick=()=>dialog.close()
}
$('#settings').onclick=settings
let audio,mix,musicTimer,track='',volume=.45
function stopMusic(){
 clearInterval(musicTimer);audio?.close();audio=null;track=''
 update($('#sound'),'volume-x','Music player')
}
function startMusic(name){
 stopMusic();if(!name)return
 track=name;audio=new AudioContext();mix=audio.createGain();mix.gain.value=volume;mix.connect(audio.destination)
 update($('#sound'),'volume-2','Music player')
 const tone=(f,d,v,type='sine',drop=false)=>{
 let o=audio.createOscillator(),g=audio.createGain(),s=audio.currentTime
 o.type=type;o.frequency.value=f;if(drop)o.frequency.exponentialRampToValueAtTime(44,s+.18)
 g.gain.value=0;g.gain.linearRampToValueAtTime(v,s+Math.min(.07,d/5));g.gain.exponentialRampToValueAtTime(.0001,s+d)
 o.connect(g).connect(mix);o.start();o.stop(s+d)
 }
 if(track==='Rain'){
 const buf=audio.createBuffer(1,audio.sampleRate*5,audio.sampleRate),a=buf.getChannelData(0)
 let y=0;for(let i=0;i<a.length;i++){y=y*.93+.05*(Math.random()*2-1);a[i]=y}
 const source=audio.createBufferSource();source.buffer=buf;source.loop=true;source.connect(mix);source.start()
 musicTimer=setInterval(()=>tone(700+Math.random()*850,.075,Math.random()*.014),130)
 }else{
 let n=0
 function tick(){
 const chord=[[48,55,59,64],[45,52,55,60],[41,48,52,57],[43,50,53,59]][Math.floor(n/8)%4]
 const freq=a=>440*2**((a-69)/12)
 tone(freq(chord[[0,2,1,3,2,1,3,2][n%8]]),track==='Lo-fi'?1.3:3.7,.125)
 if(track==='Lo-fi'){
 if(n%4===0||n%8===5)tone(160,.32,.26,'sine',true)
 if(n%4===2)tone(177,.1,.047,'triangle')
 if(n%4===0)tone(freq(chord[0]-12),1.45,.13)
 tone(6500,.049,.012,'triangle')
 }
 n++
 }
 tick();musicTimer=setInterval(tick,track==='Lo-fi'?382:630)
 }
}
function music(){
 discover('Music');modal('Room radio','headphones','<h3>Choose a sound</h3><div class="choices"></div><label>Volume<input type="range" min="0" max="100" id="volume" value="'+volume*100+'"></label>','options')
 for(let name of ['Lo-fi','Rain','Ambient','Off']){
 const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed',(track||'Off')===name)
 b.onclick=()=>{startMusic(name==='Off'?'':name);music()};$('.choices').append(b)
 }
 $('#volume').oninput=e=>{volume=e.target.value/100;if(mix&&audio)mix.gain.value=volume}
}
$('#sound').onclick=music
function badges(){
 modal('Room discoveries','trophy','<h3>'+seen.size+' of '+categories.length+' discoveries</h3><progress max="17" value="'+seen.size+'"></progress><p>Explore the room to collect each badge. Your progress stays on this device.</p><div class="collection"></div><h3>Language hunt</h3><p>Find the five language tokens hidden in the portfolio sections.</p><div id="tokens"></div><button class="primary" id="play">Play Stack Sprint</button>','options')
 const clues=['Meet the developer','Browse the work','Check the neon sign','Try the coffee mug','Look at the books','Try the laptop','Inspect the trophy','Enter the monitor','Find the little robot','Wake the cat','Look below the neon','Search under the desk','Play Stack Sprint','Check the wall time','Try the headphones','Tap the skyline','Switch the lamp']
 categories.forEach((c,i)=>{const row=document.createElement('div');row.className=seen.has(c)?'earned':'';row.innerHTML=icons[seen.has(c)?'badge-check':'search']+(seen.has(c)?c:clues[i]);$('.collection').append(row)})
 $('#tokens').textContent=languages.map(([k])=>coins.has(k)?k:'?').join('  ·  ')
 $('#play').onclick=arcade
 if(seen.size>=5)$('article').insertAdjacentHTML('beforeend','<p>Secret unlocked · Type <code>sudo party</code> in the RohithOS terminal.</p>')
}
$('#badges').onclick=badges
const languages=[['Java','Skills'],['Python','Education'],['C++','Achievements'],['JS','Projects'],['C','Experience']],coins=new Set(read('coins',[]))
function token(page){
 const item=languages.find(pair=>pair[1]===page);if(!item)return
 const key=item[0],b=document.createElement('button');b.className='coin'
 b.textContent=coins.has(key)?key+' collected':'Collect '+key
 b.onclick=()=>{coins.add(key);save('coins',[...coins]);b.textContent=key+' collected';if(coins.size===5)badges()}
 $('article').append(b)
}
function drawer(){
 discover('Drawer')
 modal('Secret drawer','star','<h3>Midnight Pixels</h3><p>A hidden pixel editor for the room. Draw a tiny icon and save it to your device.</p><div id="pixels"></div><div class="choices"><input aria-label="Paint color" id="paint" type="color" value="#af8fff"><button id="erase">Clear</button><button id="png">Save PNG</button></div>','options')
 const grid=$('#pixels')
 for(let i=0;i<100;i++){
 const b=document.createElement('button');b.setAttribute('aria-label','Pixel '+(i+1));b.onclick=()=>{b.style.backgroundColor=$('#paint').value};grid.append(b)
 }
 $('#erase').onclick=()=>[...grid.children].forEach(b=>b.style.backgroundColor='')
 $('#png').onclick=()=>{const canvas=document.createElement('canvas');canvas.width=canvas.height=400;const c=canvas.getContext('2d')
 ;[...grid.children].forEach((b,i)=>{if(b.style.backgroundColor){c.fillStyle=b.style.backgroundColor;c.fillRect((i%10)*40,Math.floor(i/10)*40,40,40)}})
 const link=document.createElement('a');link.href=canvas.toDataURL();link.download='midnight-pixels.png';link.click()}
}
function arcade(){
 discover('Arcade')
 modal('Stack Sprint','gamepad-2','<p>The leftmost bracket is on top. Tap the matching closing bracket before time runs out.</p><div id="score"></div><div id="stack"></div><div class="choices" id="keys"></div><button class="primary" id="start">Start round</button>','options')
 let score=0,list=[],end=0,job,best=read('best',0)
 const screen=$('#stack'),status=$('#score'),start=$('#start')
 status.textContent='Best score · '+best;screen.textContent='{ [ ('
 function paint(){
 screen.textContent=list.map(i=>'([{'[i]).reverse().join('  ')
 status.textContent=score+' cleared · '+Math.ceil(Math.max(0,end-Date.now())/1000)+'s'
 }
 const rnd=()=>Math.floor(Math.random()*3)
 for(const [i,key] of [...')]}'].entries()){
 const b=document.createElement('button');b.textContent=key;b.onclick=()=>{
 if(Date.now()>=end)return
 if(i===list.at(-1)){list.pop();score++;list.unshift(rnd())}else end-=2000
 paint()
 };$('#keys').append(b)
 }
 start.onclick=()=>{
 end=Date.now()+30000;score=0;list=Array.from({length:5},rnd);start.hidden=true;paint()
 job=setInterval(()=>{
 if(!dialog.open||!status.isConnected){clearInterval(job);return}
 paint()
 if(Date.now()>=end){clearInterval(job);best=Math.max(best,score);save('best',best);status.textContent='Score '+score+' · Best '+best;screen.textContent=score>=15?'Stack expert!':'Round over';start.hidden=false;start.textContent='Play again'}
 },150)
 }
}
function recruiter(){
 modal('Samala Rohith Reddy','briefcase-business','<div class="summary"><strong>Software Engineer</strong><p>Chennai, India · B.Tech CSE at SRMIST · CGPA 9.35/10</p><div class="choices"><a href="Rohith-Reddy.pdf" download>Download résumé</a><a href="mailto:sunny20062509@gmail.com">Email Rohith</a>'+links+'</div></div><div id="toc"></div><div id="profile"></div>','profile')
 for(const name of ['Experience','Projects','Skills','Education','Achievements']){
 const group=document.createElement('section');group.innerHTML='<h2>'+name+'</h2>'
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>dialog.scrollTo({top:group.offsetTop-90,behavior:'smooth'});$('#toc').append(b)
 for(const [title,sub,desc,slug] of pages[name][3]){
 const row=document.createElement('div')
 row.innerHTML='<h3>'+title+'</h3><small>'+sub+'</small><p>'+desc+'</p>'+(slug?'<a target="_blank" rel="noopener" href="https://'+slug+'.netlify.app/">Visit project</a>':'')
 if(name==='Projects'){
 const challenge=['How can a learner see why an algorithm picks a particular edge?','How does input order affect the work a sort performs?','How can two developers compare their public activity?','How can a visitor evaluate a proposed website redesign?','How can someone review missed and completed doses?','How can drivers and passengers coordinate shared journeys?'][group.children.length-1]
 row.querySelector('p').insertAdjacentHTML('beforebegin','<h4>'+challenge+'</h4>')
 }
 group.append(row)
 }
 $('#profile').append(group)
 }
 const repos=document.createElement('button');repos.textContent='Explore GitHub repositories';repos.onclick=()=>{dialog.close();boot('Activity')};$('#profile').append(repos)
}
$('#recruit').onclick=recruiter
// Local supervised nearest-neighbour classifier. Only résumé facts are returned.
const examples=[
 ['who are you|who is rohith|introduce yourself|about rohith|name|tell me about yourself','I’m Samala Rohith Reddy, a computer science student at SRMIST in Chennai. I build Java applications and tools that visualize algorithms.'],
 ['strongest project|favorite project|best work|featured project|graph visualizer|graphviz pro|dijkstra bfs dfs','GraphViz Pro is a good place to start. It visualizes six algorithms with draggable nodes, a timeline and synchronized pseudocode. Open Projects to try BFS and DFS.'],
 ['why hire you|why should we hire him|strengths|hire rohith','I’ve worked on Java and web apps across three internships. For a quick sample of how I think, try the last-seat booking problem under Hire me.'],
 ['how good at java|java experience|java programmer|java proficiency','At CodeAlpha I used Java collections, object-oriented design and file storage for projects including a trading simulator and hotel reservation system. I also completed NPTEL Java training.'],
 ['internship experience|internships|where did you work|job history|companies','I interned at Indiwebpros and ScholarX on web applications and at CodeAlpha in Java programming. Open Experience for dates and details.'],
 ['skills|tech stack|programming languages|technologies|frameworks','I use Java, Python, C, C++ and JavaScript. My web stack includes React, Node.js, Express, MySQL and MongoDB.'],
 ['college|what is his cgpa|university|education|cgpa|gpa|degree|studying','I’m pursuing a B.Tech in Computer Science and Engineering at SRMIST, Kattankulathur. My CGPA is 9.35/10.'],
 ['contact|available|availability|email|reach you|phone','Email sunny20062509@gmail.com to check my current availability.'],
 ['hackathons|leetcode|competitive programming|problems solved','My résumé lists 5+ hackathons and 50+ problems solved on LeetCode.'],
 ['projects|what have you built|list projects','My portfolio includes '+pages.Projects[3].map(p=>p[0]).join(', ')+'.'],
 ['hello|hi|hey','Hi! Ask about my projects, education, internships or programming skills.'],
 ['hobbies|free time|tennis|badminton','I play tennis and badminton and have helped organize campus activities at SRMIST.']
]
for(const [page,record] of Object.entries(pages))for(const [title,sub,desc] of record[3])examples.push([title+'|'+title.split(' · ')[0]+'|'+title+' '+sub+' '+desc,title+'. '+sub+' '+desc])
function words(s){return s.toLowerCase().match(/[a-z0-9+#]+/g)?.filter(w=>!('a an the i he she you him his tell me what is in how are your to does did about at have and of for on this'.split(' ').includes(w)))||[]}
const training=examples.flatMap(([q,a])=>q.split('|').map(x=>[new Set(words(x)),a]))
const weights=new Map()
for(const [terms] of training)for(const w of terms)weights.set(w,(weights.get(w)||0)+1)
const weight=w=>Math.log(1+training.length/(weights.get(w)||1))
function answer(q){
 const xs=new Set(words(q))
 let best=0,result=''
 for(const [terms,text] of training){
 const length=set=>Math.sqrt([...set].reduce((n,w)=>n+weight(w)**2,0))
 const sim=[...xs].reduce((n,w)=>n+(terms.has(w)?weight(w)**2:0),0)/(length(terms)*length(xs)||1)
 if(sim>best){result=text;best=sim}
 }
 return best>=.34?result:'I don’t have a reliable answer in my résumé. Try asking about a project by name, or email me for details.'
}
function ask(){
 discover('Assistant');modal('Ask Rohith','bot','<p>Local résumé assistant · Answers come from the portfolio.</p><div id="log" aria-live="polite"></div><div class="choices" id="ideas"></div><form id="askForm"><input maxlength="240" required aria-label="Question" placeholder="Ask about my work…"><button class="primary">Ask</button></form>','options')
 const log=$('#log'),input=$('#askForm input')
 function send(q){
 if(!q.trim())return
 for(const [i,msg] of [q,answer(q)].entries()){const b=document.createElement('p');b.className=i?'reply':'question';b.textContent=msg;log.append(b)}
 log.scrollTop=log.scrollHeight;input.value='';input.focus()
 }
 for(const q of ['Best project?','Java experience?','Why hire you?','Internships?']){
 const b=document.createElement('button');b.textContent=q;b.onclick=()=>send(q);$('#ideas').append(b)
 }
 $('#askForm').onsubmit=e=>{e.preventDefault();send(input.value)};input.focus()
}
$('#assistant').onclick=ask

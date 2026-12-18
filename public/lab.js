const labs={
 'Route planning':['A delivery team needs the shortest path through a city. Road distances are nonnegative, and some stops may be unreachable.','I’d model intersections as vertices and roads as weighted edges. Dijkstra’s algorithm with a priority queue finds a minimum-distance path. I’d return a clear “no route” result for disconnected stops.','Test a disconnected map, two equal paths and a longer route with fewer turns.','Java · Graphs · Priority queues',0],
 'Ride matching':['Two passengers try to reserve the last seat on the same ride.','I’d first filter by route and departure time, then reserve the seat with a conditional database update inside a transaction. A unique booking key would make retries safe.','Submit two bookings at once, then replay the winning request. Only one seat should be taken.','Java · SQL · Transactions',5],
 'Developer analytics':['A dashboard needs to compare public repositories without exhausting the API quota.','I’d fetch both profiles concurrently, cache repeated reads and show the last refresh time. If one request fails, the other profile should remain usable.','Simulate a rate limit, an empty account and a profile with 100+ repositories.','REST APIs · Caching · JavaScript',2],
 'Reliable reminders':['A reminder service restarts halfway through a batch of scheduled messages.','I’d persist each due time and give every reminder a unique delivery key. A worker could resume unfinished jobs and reuse the key when retrying with a provider that supports it.','Restart the worker after a send but before acknowledgment. Check duplicate suppression and time-zone boundaries.','Java · Scheduling · Reliability',4]
}
function hiring(){
 modal('Hire me','briefcase-business','<p>I’m looking for software engineering roles. Pick a problem below to see how I’d solve it and what I’d test first.</p><div id="scenarios" class="choices"></div><div id="pitch"></div><div class="choices"><a id="discuss">Discuss this role</a><button id="review">Recruiter view</button><a href="Rohith-Reddy.pdf" download>Résumé</a></div><small>sunny20062509@gmail.com</small>','lab')
 for(const [name,[problem,solution,test,stack,i]] of Object.entries(labs)){
 const b=document.createElement('button');b.textContent=name;$('#scenarios').append(b)
 b.onclick=()=>{
 for(const option of $('#scenarios').children)option.setAttribute('aria-pressed',b===option)
 const [title,,desc,slug]=pages.Projects[3][i]
 $('#pitch').innerHTML='<small>'+stack+'</small><h3>'+problem+'</h3><h4>My approach</h4><p>'+solution+'</p><h4>How I’d test it</h4><p>'+test+'</p><aside><small>Related work</small><h3>'+title+'</h3><p>'+desc+'</p>'+(slug?'<a target="_blank" rel="noopener" href="https://'+slug+'.netlify.app/">Open project</a>':'')+'</aside>'
 $('#discuss').href='mailto:sunny20062509@gmail.com?subject='+encodeURIComponent('Software engineering opportunity · '+name)
 }
 }
 $('#scenarios').firstChild.click();$('#review').onclick=recruiter
}
$('#hire').onclick=hiring
const faults=[
 ['Traffic spike','10,000 profile reads arrive in one second. Only 250 profiles are unique. The server can handle 400 reads per second.','Cache repeated reads','A shared cache combines requests for the same profile. Each unique profile costs one backend read.'],
 ['Database offline','100 booking requests arrive over ten seconds. Storage is offline for the first six seconds.','Queue and retry','Store pending writes in a separate queue. Retry every two seconds, up to three times.'],
 ['Duplicate records','1,000 ride events arrive with 200 repeated IDs.','Check event IDs','A unique ID check skips repeated events before they change the booking count.'],
 ['Worker crash','One of two workers fails just as 100 scheduled jobs start.','Recover stalled jobs','A second worker picks up unacknowledged jobs after their one-second lease expires.'],
 ['Slow network','100 dashboard reads have a 500 ms deadline. Every fourth response takes 1.2 seconds.','Serve cached data','For late responses, show a labeled cached copy when available. Five requests have no previous result.']
]
function runModel(kind,guard){
 const ids=new Set(),n=[10000,100,1000,100,100][kind],samples=[]
 let failed=0,recovered=0,cost=0,skipped=0
 for(let i=0;i<n;i++){
 let duration=20
 if(kind===0){
 const id=i%250
 if(guard&&ids.has(id)){recovered++;duration=2}
 else if(i>=400){failed++;duration=1000}
 ids.add(id)
 }else if(kind===1){
 let second=Math.floor(i/10),tries=0
 while(guard&&second<6&&tries<3){tries++;second+=2}
 duration+=2000*tries
 if(second<6)failed++;else if(tries)recovered++
 }else if(kind===2){
 if(ids.has(i%800)){if(guard)skipped++;else failed++}
 ids.add(i%800)
 }else if(kind===3&&i%2===0){
 if(guard){duration+=1000;recovered++}else failed++
 }else if(kind===4&&i%4===0){
 duration=500;if(guard&&i%20!==0)recovered++;else failed++
 }
 cost+=duration
 if((i+1)%(n/10)===0)samples.push(failed)
 }
 return {failed,recovered,skipped,n,ms:Math.round(cost/n),samples}
}
function breakLab(){
 modal('Break My Project','flask-conical','<p>Run a local failure simulation. No requests go to a live project.</p><div class="choices" id="experiments"></div><div id="testcase"></div>','lab')
 for(const [i,[name,story,fix,why]] of faults.entries()){
 const b=document.createElement('button');b.textContent=name;$('#experiments').append(b)
 b.onclick=()=>{
 for(const option of $('#experiments').children)option.setAttribute('aria-pressed',b===option)
 $('#testcase').innerHTML='<h3>'+name+'</h3><p>'+story+'</p><button id="inject" class="primary">Trigger failure</button><div id="report" aria-live="polite"></div>'
 function simulate(guard){
 const r=runModel(i,guard),base=runModel(i,false)
 const div=$('#report')
 const row=(title,val)=>'<div class="result"><div>'+title+'<b>'+val.toLocaleString('en-IN')+' / '+r.n.toLocaleString('en-IN')+'</b></div><meter min="0" max="'+r.n+'" value="'+val+'"></meter></div>'
 div.innerHTML='<h4>'+(i===2?'Unwanted duplicate writes':'Failed operations')+'</h4>'+row('Before',base.failed)+(guard?row('With recovery',r.failed):'')+'<div class="trace"></div>'
 const log=div.querySelector('.trace')
 log.textContent='Batch started · '+r.n+' operations'
 $('#inject').disabled=true
 let k=0
 const tick=setInterval(()=>{
 if(!div.isConnected||!dialog.open){clearInterval(tick);return}
 log.textContent='Processed '+(k+1)*10+'% · '+r.samples[k]+' errors'
 if(++k===10){
 clearInterval(tick)
 log.textContent+=' · '+r.ms+' ms mean modeled time'
 div.insertAdjacentHTML('beforeend','<h3>'+fix+'</h3><p>'+why+'</p>'+(guard?'<small>'+ (r.recovered+r.skipped).toLocaleString('en-IN')+' operations handled by the safeguard. '+(i===4?'Five still time out.':'')+'</small>':'<button id="fix">Apply safeguard and rerun</button>'))
 if(!guard)$('#fix').onclick=()=>simulate(true)
 if($('#inject'))$('#inject').disabled=false
 }
 },75)
 }
 $('#inject').onclick=()=>simulate(false)
 }
 }
 $('#experiments').firstChild.click()
}
$('#break').onclick=breakLab
const pigments=['#9575ff','#65d8ff','#55deb4','#ffcf54','#ff8566','#f97abe','#f5f2ff','#47517b']
let mural=[],wallStatus='Loading…'
async function wallData(body){
 const response=await fetch('/api/wall',body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'})
 const data=await response.json()
 if(!response.ok)throw Error(data.error||'Could not save this mark.')
 mural=data.marks
 return mural
}
function miniature(){
 const [x,y]=project([-1.95,2.86,2.57])
 ctx.save();ctx.translate(x,y);ctx.transform(co,.535*si,0,1,0,0)
 ctx.fillStyle='#c88e75';ctx.fillRect(-52,-36,104,72)
 ctx.fillStyle='#201930';ctx.fillRect(-48,-32,96,64)
 if(!mural.length){
 for(let j=0;j<20;j++){ctx.fillStyle=pigments[j%7];ctx.fillRect(-40+j*4,Math.sin(j*.54)*15,4,5)}
 }else for(const m of mural){ctx.fillStyle=pigments[m.pigment];ctx.fillRect(-48+m.cell%24*4,-32+Math.floor(m.cell/24)*4,4,4)}
 ctx.restore()
}
hit('Pixel wall',[-1.95,2.86,2.57],()=>wallPanel(),9)
wallData().catch(()=>{})
function wallPanel(){
 modal('Leave Your Mark','grid-3x3','<p>Pick a color and an empty square. Each visitor can add one permanent pixel to the shared room wall.</p><div id="palette"></div><div id="mosaic"></div><p id="wallNote" role="status">Loading the wall…</p><div class="choices"><button class="primary" id="place" disabled>Place pixel</button><button id="refresh">Refresh</button></div>','lab')
 const grid=$('#mosaic'),note=$('#wallNote'),place=$('#place'),refresh=$('#refresh')
 let chosen=-1,hue=0,busy=false
 const names=['Violet','Sky','Mint','Yellow','Coral','Pink','White','Slate']
 pigments.forEach((c,i)=>{
 const b=document.createElement('button');b.style.background=c;b.setAttribute('aria-label',names[i])
 b.onclick=()=>{hue=i;for(const [j,btn] of [...$('#palette').children].entries())btn.setAttribute('aria-pressed',i===j);paint()}
 $('#palette').append(b)
 })
 function paint(){
 if(!grid.isConnected)return
 const cells=new Map(mural.map(m=>[m.cell,m])),mine=mural.find(m=>m.mine)
 if(mine||cells.has(chosen))chosen=-1
 for(let i=0;i<384;i++){
 let b=grid.children[i]
 if(!b){b=document.createElement('button');b.onclick=()=>{chosen=i;paint()};grid.append(b)}
 const m=cells.get(i)
 b.disabled=busy||!!mine||!!m
 b.style.background=m?pigments[m.pigment]:chosen===i?pigments[hue]:''
 b.className=m?.mine||chosen===i?'selected':''
 b.setAttribute('aria-label','Row '+(Math.floor(i/24)+1)+', column '+(i%24+1)+(m?' · '+names[m.pigment]:''))
 }
 place.disabled=busy||chosen<0||!!mine
 note.textContent=mine?'Your pixel is saved and outlined.':chosen>=0?'Previewing '+names[hue]+' at row '+(Math.floor(chosen/24)+1)+', column '+(chosen%24+1)+'.':mural.length+' of 384 squares filled.'
 }
 async function sync(write){
 if(busy)return;busy=true;refresh.disabled=true;place.disabled=true;paint()
 const body=write?{cell:chosen,pigment:hue}:null
 try{await wallData(body);busy=false;paint()}
 catch(e){busy=false;paint();place.disabled=true;note.textContent=e.message.includes('already')?e.message+' Refresh the wall.':'Wall unavailable. Refresh to check the saved pixels.'}
 refresh.disabled=false
 }
 $('#palette').firstChild.click();refresh.onclick=()=>sync(false);place.onclick=()=>sync(true);sync(false)
}
$('#mark').onclick=wallPanel
let geometry
async function inspectRoom(){
 modal('X-Ray mode','scan-line',`<div class="inspect"><div class="blueprint"><canvas id="wire" width="1048" height="924" aria-label="Interactive wireframe of Rohith’s Room"></canvas><div id="pins"></div><label>Rotate <input id="viewpoint" type="range" min="21" max="69" step=".5" value="${21+4*frame}"></label></div>
 <div class="info"><div id="metrics">Loading room geometry…</div><div id="parts"></div><div id="details"></div></div></div>
 <details open><summary>Recent browser requests</summary><div id="network"></div></details>`,'lab inspector')
 const canvas=$('#wire'),c=canvas.getContext('2d'),rotation=$('#viewpoint'),pins=$('#pins'),metrics=$('#metrics')
 const parts=[
 ['Monitor',[-2.35,-.73,2.11],boot,['Click','Camera zoom','RohithOS'],'Focus moves from the room into the project desktop.'],
 ['Cat',[2,-.5,1.42],kitten,['Pointer','Bed coordinates','Animation'],'The cat tracks the pointer inside the boundaries of the mattress.'],
 ['Window',[1,2.56,3.2],weather,['Chennai','Open-Meteo','Weather effects'],'Live mode fetches the weather for Chennai. Your location stays private.'],
 ['Pixel wall',[-1.95,2.86,2.57],wallData,['Pixel choice','/api/wall','Shared storage'],'The server accepts one color per visitor and protects occupied cells.'],
 ['Laptop',[.24,-1.66,.59],copyEmail,['Contact','Email address','Clipboard'],'The contact panel copies the address when you ask.'],
 ['Room',[.05,-.2,.1],draw3d,['Mesh','Lights','WebGL 2'],'The room uses live geometry when WebGL 2 is available and pre-rendered angles otherwise.']
 ]
 function pick(index){
 const [title,,fn,steps,note]=parts[index]
 for(const list of [pins,$('#parts')])for(const [j,b] of [...list.children].entries())b.setAttribute('aria-pressed',j===index)
 $('#details').innerHTML='<h3>'+title+'</h3><div id="flow">'+steps.map(s=>'<span>'+s+'</span>').join('')+'</div><p>'+note+'</p><details><summary>Inspect source · '+fn.name+'()</summary><pre></pre></details>'
 $('#details pre').textContent=fn.toString()
 }
 parts.forEach(([name],i)=>{
 for(const parent of [pins,$('#parts')]){
 const b=document.createElement('button');b.setAttribute('aria-label',name);b.title=name;b.onclick=()=>pick(i)
 if(parent!==pins)b.textContent=name
 parent.append(b)
 }
 })
 pick(0)
 function network(){
 const rows=performance.getEntriesByType('resource').filter(e=>['fetch','xmlhttprequest','script','img'].includes(e.initiatorType)).slice(-7).reverse()
 $('#network').replaceChildren()
 for(const r of rows){
 const row=document.createElement('div'),u=new URL(r.name)
 row.textContent=(u.origin===location.origin?'':u.host)+u.pathname+'  ·  '+Math.round(r.duration)+' ms'+(r.transferSize?'  ·  '+Math.ceil(r.transferSize/1024)+' KB':'')
 $('#network').append(row)
 }
 }
 network()
 try{
 if(!geometry){const r=await fetch('room.bin');if(!r.ok)throw Error();geometry=new Int16Array(await r.arrayBuffer())}
 if(!canvas.isConnected)return
 network()
 }catch{metrics.textContent='Could not load geometry. Reopen X-Ray to retry.';return}
 let last=-1,from,frames=0,since=performance.now()
 function draw(now){
 if(!canvas.isConnected||!dialog.open)return
 let theta=+rotation.value
 if(last!==theta){
 last=theta
 const a=theta*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a)
 const xy=(x,y,z)=>[524+100*(x*ca+y*sa),462-84.45*(z-2.06)+53.55*(x*sa-y*ca)]
 c.clearRect(0,0,1048,924);c.beginPath();c.strokeStyle='#71e4f5a8';c.lineWidth=1.25;let batches=0
 for(let i=0;i<geometry.length;i+=18){
 if((sa*geometry[i+3]-ca*geometry[i+4])*.844+.535*geometry[i+5]<0)continue
 const point=j=>xy(geometry[j]/5000,geometry[j+1]/5000,geometry[j+2]/5000)
 const [x,y]=point(i),[u,v]=point(i+6),[f,g]=point(i+12)
 if(Math.abs((x-u)*(y-g)-(y-v)*(x-f))<2)continue
 c.moveTo(x,y);c.lineTo(u,v);c.lineTo(f,g);c.closePath();if(++batches%160===0){c.stroke();c.beginPath()}
 }
 c.strokeStyle='#71e4f5a8';c.lineWidth=1.25;c.stroke()
 parts.forEach(([,p],i)=>{const [x,y]=xy(...p);pins.children[i].style.left=x/10.48+'%';pins.children[i].style.top=y/9.24+'%'})
 }
 frames++
 if(now-since>=550){
 const heap=performance.memory?.usedJSHeapSize
 metrics.textContent=Math.round(frames*1000/(now-since))+' browser FPS · '+(geometry.length/18).toLocaleString('en-IN')+' triangles · '+(heap?(heap/1048576).toFixed(1)+' MB JS heap':(geometry.byteLength/1048576).toFixed(1)+' MB mesh')
 frames=0;since=now;network()
 }
 requestAnimationFrame(draw)
 }
 canvas.onpointerdown=e=>{from=[e.clientX,+rotation.value];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(from)rotation.value=from[1]+(e.clientX-from[0])*85/canvas.clientWidth}
 canvas.onlostpointercapture=()=>from=null
 requestAnimationFrame(draw)
}
$('#xray').onclick=inspectRoom

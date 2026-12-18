const $=s=>document.querySelector(s), room=$('#room'), dialog=$('dialog'),scene=$('#scene')
const links='<a target="_blank" rel="noopener" href="https://github.com/Rohith20062509">GitHub</a><a target="_blank" rel="noopener" href="https://www.linkedin.com/in/rohithreddy2006/">LinkedIn</a>'
const pages={
'About me':['user','#bf99ff',[-.48,-.63,1.57],[
['Samala Rohith Reddy','Computer science student · Chennai, India','I’m Rohith. I write Java for problem solving and JavaScript for projects you can play with in a browser. Two of my favourites are GraphViz Pro and SortViz Pro. Both let you pause an algorithm and follow the pseudocode line by line.'],
['After class','Tennis · Badminton · Campus activities','I play both tennis and badminton. On campus, I’ve helped organize events with Milan Fest and the Directorate of Student Affairs at SRMIST.'],
['Languages','','Telugu is my native language. I also speak English and Hindi and understand some Tamil.']]],
Projects:['monitor','#80c8ff',[-2.28,-.97,2.15],[
['GraphViz Pro','JavaScript · HTML Canvas','Draw two routes between the same points. Run Dijkstra, then rewind to the exact step where one route wins. You can also try BFS, DFS, A*, Kruskal and Prim.','graphviz-pro'],
['SortViz Pro','JavaScript · HTML · CSS','What changes if the list is almost sorted? I built a way to watch six algorithms work through different inputs and count every comparison and swap.','sortviz-pro'],
['GitHub Profile Analyzer','JavaScript · GitHub REST API','Put two GitHub profiles side by side to see which languages each person uses and when they commit most often.','githubanalyzerbysrr'],
['Nexora','Team lead · JavaScript · Claude API','I led the team that built Nexora. Visitors can try a website redesign with Claude, use the terminal or change the numbers in the ROI calculator.','nexorabytfi'],
['Smart Medication Management System','Java · HTML · CSS','I built a Java app that keeps a record of taken and missed doses alongside the reminder schedule. You can review a day or a whole week.'],
['Smart Carpooling Management System','Java · SQL · HTML · CSS','A ride only works if the timing fits too. My Java app matches drivers and passengers by route and departure time, then keeps track of their bookings.']]],
Skills:['code-xml','#65dfcb',[-2.9,-1.94,2.98],[
['Programming','','Java, C, C++, JavaScript and Python'],
['Web development','','React, Node.js, Express, HTML5, CSS3, PHP and REST APIs'],
['Data and tools','','MySQL, MongoDB, Git, GitHub, Linux, VS Code and Postman'],
['Foundations','','Data structures, algorithms, object-oriented programming and database design']]],
Experience:['briefcase-business','#ffb789',[-1.85,1.32,1.8],[
['Indiwebpros · Full Stack Intern','12 Jun – 7 Aug 2026 · Remote','I worked with a team to implement and test web features, debug application issues and manage changes with version control.'],
['CodeAlpha · Java Programmer Intern','10 Jun – 10 Jul 2026 · Remote','I built a grade tracker, stock trading simulator, chatbot and hotel reservation system using Java collections, file storage and object-oriented design.'],
['ScholarX · Full Stack Intern','5–6 Jun 2026 · Remote','I worked on a MERN task dashboard, SaaS billing portal and analytics dashboard, including role-based access and billing workflows.']]],
Education:['graduation-cap','#ef96d1',[-2.46,1.17,3.63],[
['SRM Institute of Science and Technology','B.Tech in Computer Science and Engineering · 2024 – present','Kattankulathur, Chennai · CGPA 9.35/10'],
['Sri Chaitanya Junior College','Intermediate · 2022 – 2024','Mathematics, Physics and Chemistry · Vijayawada · 94%'],
['Certifications and training','NPTEL · Acmegrade','Java programming, operating systems, object-oriented programming, database management systems and web development.']]],
Contact:['mail','#a6a5ff',[.24,-1.68,.68],[
['Get in touch','Chennai, India','Have a project idea or an internship opportunity? Send me an email or connect with me on LinkedIn.']]],
Achievements:['trophy','#ffca65',[-2.55,-.48,3.84],[
['All India Rank 340','SRMIST entrance examination','I’ve maintained a 9.35/10 CGPA while participating in campus activities and technical competitions.'],
['Project leadership','6+ team projects','I’ve led teams from the first idea through deployment, including the Nexora consultancy website.'],
['Hackathons and open source','5+ hackathons · 50+ LeetCode problems','I’ve contributed fixes, documentation and feature improvements to open-source repositories on GitHub.']]]}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icons[el.dataset.icon]))
function openPage(name){
 discover(name);dialog.className=''
 const [icon,,,items]=pages[name]
 $('#heading').innerHTML=icons[icon]+name
 $('article').innerHTML=items.map(([title,sub,desc,slug])=>'<div><h3>'+title+'</h3>'+(sub?'<small>'+sub+'</small>':'')+'<p>'+desc+'</p>'+(slug?'<a target="_blank" rel="noopener" href="https://'+slug+'.netlify.app/">Open '+title+'</a>':'')+'</div>').join('')+(name==='Contact'?'<a href="mailto:sunny20062509@gmail.com">sunny20062509@gmail.com</a><br>'+links:name==='About me'?'<button data-page="Achievements" data-icon="trophy">'+icons.trophy+' Achievements</button>':name==='Projects'?links:'')
 if(name==='About me')$('article > div').insertAdjacentHTML('afterbegin','<img class="bio-photo" alt="Rohith in a black T-shirt" src="rohith.webp">')
 if(name==='Projects'){sortDemo();graphDemo();projectFilters()}
 if(name==='Contact')copyEmail()
 token(name)
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;$('#close').focus()
}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
document.addEventListener('click',e=>{let b=e.target.closest('[data-page]');if(b){if(b.classList.contains('dot')&&b.dataset.page==='Projects')boot();else openPage(b.dataset.page)}})
let live=false,frame=6,day=false,drag=null
const dots=[]
for(let [name,[icon,color,pos]] of Object.entries(pages)){
 let btn=document.createElement('button')
 btn.dataset.page=name;btn.innerHTML=icons[icon]+name;btn.style.setProperty('--color',color)
 if(name!=='Achievements')$('nav').append(btn)
 const dot=document.createElement('button');dot.className='dot';dot.setAttribute('aria-label',name==='Projects'?'RohithOS':name);dot.dataset.page=name
 room.append(dot);dots.push([dot,pos])
}
const url=i=>'r'+(i+(day?100:0))+'.webp'
function render(i){
 frame=Math.min(12,Math.max(0,live?i:Math.round(i)));$('#turn').value=frame
 if(live)draw3d();else if(scene.getAttribute('src')!==url(Math.round(frame)))scene.src=url(Math.round(frame))
 const a=(45+((live?frame:Math.round(frame))-6)*4)*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
 for(const [dot,[x,y,z]] of dots){
 dot.style.left=(50+100*(x*c+y*s)/10.48)+'%'
 dot.style.top=(50-100*(.844*(z-2.06)-.535*(x*s-y*c))/9.242)+'%'
 }
}
render(6)
function prime(){for(let i=0;i<=12;i++){let im=new Image();im.src=url(i)}}
window.addEventListener('load',prime)
room.onpointerdown=e=>{if(magnified())return;drag=[e.clientX,frame];if(!e.target.closest('button'))room.setPointerCapture(e.pointerId)}
room.onpointermove=e=>{if(drag&&Math.abs(e.clientX-drag[0])>4){room.setPointerCapture(e.pointerId);render(drag[1]+(e.clientX-drag[0])*22/room.clientWidth)}}
window.addEventListener('pointerup',()=>drag=null);window.addEventListener('pointercancel',()=>drag=null)
room.onlostpointercapture=()=>drag=null
room.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home'].includes(e.key)){e.preventDefault();render(e.key==='Home'?6:frame+(e.key==='ArrowRight'?1:-1))}}
function update(el,icon,title){el.innerHTML=icons[icon];el.setAttribute('aria-label',title);el.title=title}
function sortDemo(){
 const panel=document.createElement('section')
 panel.className='demo'
 panel.innerHTML='<small>Bubble sort playground</small><figure aria-label="Array"></figure><div class="row"><button>Run sort</button><button>Shuffle</button><output></output></div>'
 $('article').children[1].append(panel)
 const [run,shuffle]=panel.querySelectorAll('button'),bars=panel.querySelector('figure'),count=panel.querySelector('output')
 let nums=[7,4,8,2,6,3,5,1],pos=0,end=7,swaps=0,tick
 function paint(){
 bars.innerHTML=nums.map((v,i)=>'<b style="height:'+(12+9*v)+'%;background:'+(i>end?'#5edcc3':i===pos||i===pos+1?'#ffb67c':'#bca1ff')+'">'+v+'</b>').join('')
 count.value=swaps+' swaps'
 }
 function stop(){clearInterval(tick);tick=null;run.textContent=end?'Run sort':'Replay'}
 run.onclick=()=>{
 if(tick)return stop()
 if(!end)shuffle.click()
 run.textContent='Pause'
 tick=setInterval(()=>{
 if(!panel.isConnected||!dialog.open)return stop()
 if(nums[pos]>nums[pos+1]){[nums[pos],nums[pos+1]]=[nums[pos+1],nums[pos]];swaps++}
 if(++pos===end){pos=0;end--}
 if(!end)stop()
 paint()
 },185)
 }
 shuffle.onclick=()=>{pos=swaps=0;end=7;stop();for(let i=7;i;i--){const j=Math.floor(Math.random()*(i+1));[nums[i],nums[j]]=[nums[j],nums[i]]}paint()}
 paint()
}
const viewport=$('.viewport'),tools=$('#tools'),size=$('#size')
function magnified(){return !tools.hidden && +size.value>100}
function resizeView(){
 const scale=Number(size.value)/100
 const base=Math.min(viewport.clientWidth,viewport.clientHeight*110/97)
 const x=(viewport.scrollLeft+viewport.clientWidth/2)/viewport.scrollWidth
 const y=(viewport.scrollTop+viewport.clientHeight/2)/viewport.scrollHeight
 room.style.width=base*scale+'px'
 viewport.scrollLeft=viewport.scrollWidth*x-viewport.clientWidth/2
 viewport.scrollTop=viewport.scrollHeight*y-viewport.clientHeight/2
 room.classList.toggle('panning',magnified())
}
function expand(on){
 document.body.classList.toggle('expanded',on)
 tools.hidden=!on
 if(on){
  size.value=100;resizeView();$('#exit').focus()
 }else{
  room.style.width='';room.classList.remove('panning','clean')
  $('#marks').setAttribute('aria-pressed','true');$('#zoom').focus()
 }
}
$('#zoom').onclick=()=>expand(true)
$('#exit').onclick=()=>expand(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&!tools.hidden)expand(false)})
$('#marks').onclick=function(){this.setAttribute('aria-pressed',!room.classList.toggle('clean'))}
$('#tilt').onclick=()=>{size.value=100;resizeView();render(6)}
$('#turn').oninput=e=>render(+e.target.value)
size.oninput=resizeView
window.addEventListener('resize',()=>{if(!tools.hidden)resizeView()})
let pan
room.addEventListener('pointerdown',e=>{
 if(!magnified()||e.target.closest('button'))return
 room.setPointerCapture(e.pointerId)
 pan=[e.clientX+viewport.scrollLeft,e.clientY+viewport.scrollTop]
})
room.addEventListener('pointermove',e=>{
 if(!pan)return
 viewport.scrollLeft=pan[0]-e.clientX;viewport.scrollTop=pan[1]-e.clientY
})
room.addEventListener('lostpointercapture',()=>pan=null)
function projectFilters(){
 const items=Array.from($('article').children).slice(0,6)
 const filters=document.createElement('div')
 filters.className='filters'
 const options={'All 6':[0,1,2,3,4,5],'Algorithms':[0,1],'Web apps':[2,3],'Java':[4,5]}
 for(const [name,ids] of Object.entries(options)){
  const btn=document.createElement('button');btn.textContent=name
  btn.setAttribute('aria-pressed',name==='All 6')
  btn.onclick=()=>{
   items.forEach((item,i)=>item.hidden=!ids.includes(i))
   for(const other of filters.children)other.setAttribute('aria-pressed',other===btn)
   dialog.scrollTop=0
  }
  filters.append(btn)
 }
 $('article').prepend(filters)
}
function copyEmail(){
 const copy=document.createElement('button');copy.textContent='Copy email'
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText('sunny20062509@gmail.com');copy.textContent='Email copied'}
  catch{const range=document.createRange();range.selectNodeContents($('article a'));getSelection().removeAllRanges();getSelection().addRange(range);copy.textContent='Selected for copying'}
 }
 $('article').append(copy)
}
function graphDemo(){
 const panel=document.createElement('section');panel.className='demo graph'
 panel.innerHTML='<small>Graph traversal · Pick a starting node</small><div class="network"><svg viewBox="0 0 320 148" preserveAspectRatio="none" aria-hidden="true"></svg></div><div class="row"><button>Breadth-first</button><button>Depth-first</button></div><p aria-live="polite"></p>'
 $('article').firstElementChild.append(panel)
 const map=[[1,2],[0,3,4],[0,5],[1],[1,5],[2,4]]
 const coords=[[28,74],[114,28],[114,120],[225,28],[225,120],[292,74]]
 const area=panel.querySelector('.network'),svg=area.firstChild,status=panel.querySelector('p')
 let start=0,mode=0,interval
 const buttons=[...panel.querySelectorAll('.row button')]
 const nodes=coords.map(([x,y],i)=>{
  for(const j of map[i].filter(j=>j>i)){
   const [u,v]=coords[j]
   svg.insertAdjacentHTML('beforeend','<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="currentColor" stroke-width="2"/>')
  }
  const node=document.createElement('button')
  node.textContent='ABCDEF'[i];node.style.left=x/3.2+'%';node.style.top=y/1.48+'%'
  node.onclick=()=>{start=i;walk()};area.append(node);return node
 })
 function walk(){
  clearInterval(interval)
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',mode===i))
  nodes.forEach(n=>n.className='')
  const pending=[start],visited=[]
  function step(){
   if(!panel.isConnected||!dialog.open){clearInterval(interval);return}
   let i=pending.shift()
   while(visited.includes(i))i=pending.shift()
   if(i===undefined){clearInterval(interval);return}
   visited.push(i);nodes[i].className='seen'
   if(mode)pending.unshift(...map[i]);else pending.push(...map[i])
   status.textContent='Visit order: '+visited.map(v=>'ABCDEF'[v]).join(' · ')
  }
  step();interval=setInterval(step,420)
 }
 buttons.forEach((b,i)=>b.onclick=()=>{mode=i;walk()})
 nodes[0].className='seen';status.textContent='Choose a traversal to start at A.'
}

const os=document.createElement('div')
os.id='os';os.hidden=true;document.body.append(os)
os.innerHTML='<div class="osbar"><strong>'+icons['panels-top-left']+' RohithOS</strong><time></time><button id="leave">'+icons.power+' Exit</button></div><div id="desk"></div><div id="dock"></div>'
const desk=$('#desk'),apps={},opened=new Map()
let z=10,previous
function wallpaper(n){os.dataset.wall=n;save('wall',n)}
wallpaper(read('wall','orbit'))
function osTime(){$('#localTime').textContent=india().toISOString().slice(11,16)+' IST';$('.osbar time').textContent=india().toISOString().slice(11,16)+' IST'}
osTime();setInterval(osTime,10000)
function boot(app){
 if(typeof app!=='string')app=''
 discover('Desktop');discover('Projects')
 previous=document.activeElement
 const monitor=room.querySelector('[data-page="Projects"]'),rect=monitor.getBoundingClientRect()
 function enter(){
 os.hidden=false;os.inert=false
 for(const el of document.querySelectorAll('body>header,body>main,body>nav'))el.inert=true
 document.body.classList.add('inOS')
 $('#leave').focus()
 if(app)launch(app);else if(!opened.size)launch('Files')
 }
 if(prefs.motion&&rect.width){
 const box=room.getBoundingClientRect()
 room.style.transformOrigin=(rect.left+rect.width/2-box.left)+'px '+(rect.top+rect.height/2-box.top)+'px'
 const anim=room.animate([{transform:'scale(1)'},{transform:'scale(2.9)',opacity:.25}],{duration:470,easing:'cubic-bezier(.4,0,.2,1)'})
 anim.onfinish=enter
 }else enter()
}
$('#desktop').onclick=()=>boot()
function leave(){
 os.hidden=true;document.body.classList.remove('inOS')
 for(const el of document.querySelectorAll('body>header,body>main,body>nav'))el.inert=false
 for(const w of opened.values())w.remove()
 opened.clear();document.querySelectorAll('#dock button').forEach(b=>b.classList.remove('running'));previous?.focus()
}
$('#leave').onclick=leave
document.addEventListener('keydown',e=>{if(!os.hidden&&e.key==='Escape'&&!dialog.open)leave()})
function launch(name,arg){
 if(name==='Arcade')return arcade()
 if(name==='Ask')return ask()
 const old=opened.get(name)
 if(old&&!arg){old.hidden=false;old.style.zIndex=++z;return}
 old?.remove()
 const w=document.createElement('div');w.className='window';w.style.zIndex=++z
 w.style.left=Math.max(0,(desk.clientWidth-Math.min(740,desk.clientWidth))/2+((opened.size%5)-1)*25)+'px'
 w.style.top=Math.min(20+opened.size%5*34,Math.max(0,desk.clientHeight-540))+'px'
 const dockBtn=$('#app'+name);dockBtn.classList.add('running')
 w.innerHTML='<div class="titlebar">'+icons[apps[name][0]]+'<b>'+name+'</b><button aria-label="Minimize">'+icons.minus+'</button><button aria-label="Maximize">'+icons['maximize-2']+'</button><button aria-label="Close window">'+icons.x+'</button></div><div class="content"></div>'
 const bar=w.firstChild,content=w.lastChild,[min,max,close]=bar.querySelectorAll('button')
 desk.append(w);opened.set(name,w)
 min.onclick=()=>w.hidden=true
 max.onclick=()=>w.classList.toggle('max')
 bar.ondblclick=e=>{if(!e.target.closest('button'))max.click()}
 close.onclick=()=>{opened.delete(name);w.remove();dockBtn.classList.remove('running')}
 w.onpointerdown=()=>w.style.zIndex=++z
 let move
 bar.onpointerdown=e=>{if(e.target.closest('button')||w.classList.contains('max'))return;bar.setPointerCapture(e.pointerId);move=[e.clientX-w.offsetLeft,e.clientY-w.offsetTop]}
 bar.onpointermove=e=>{if(!move)return;w.style.left=Math.max(0,Math.min(desk.clientWidth-w.offsetWidth,e.clientX-move[0]))+'px';w.style.top=Math.max(0,Math.min(desk.clientHeight-52,e.clientY-move[1]))+'px'}
 bar.onlostpointercapture=()=>move=null
 apps[name][1](content,arg)
}
window.addEventListener('resize',()=>{if(!os.hidden)for(const w of opened.values()){w.style.top='0';w.style.left='0'}})
apps.Files=['folder-code',el=>{
 el.innerHTML='<h3>Project files</h3><div class="fileList"></div><a href="Rohith-Reddy.pdf" download>'+icons['file-text']+' Resume.pdf</a>'
 pages.Projects[3].forEach(([name,stack],i)=>{
 const b=document.createElement('button');b.innerHTML=icons['folder-code']+'<span>'+name+'<small>'+stack+'</small></span>'
 b.onclick=()=>launch('Browser',{index:i});el.querySelector('.fileList').append(b)
 })
}]
apps.Browser=['globe',(el,arg)=>{
 const select=document.createElement('select');select.setAttribute('aria-label','Project')
 pages.Projects[3].forEach(([title],i)=>select.add(new Option(title,i)))
 select.value=arg?.index??0;el.append(select)
 const box=document.createElement('div');el.append(box)
 function show(){
 const [title,sub,desc,slug]=pages.Projects[3][+select.value]
 box.innerHTML='<h3>'+title+'</h3><small>'+sub+'</small><p>'+desc+'</p>'
 if(slug){
 const url='https://'+slug+'.netlify.app/'
 box.insertAdjacentHTML('beforeend','<div class="choices"><button>Load preview</button><a href="'+url+'" target="_blank" rel="noopener">Open website</a></div><small>If the preview is blocked, open the website directly.</small>')
 box.querySelector('button').onclick=e=>{
 const f=document.createElement('iframe');f.title=title;f.sandbox='allow-scripts allow-forms';f.src=url;box.append(f);e.target.remove()
 }
 }else{
 const b=document.createElement('button');b.textContent='Show project details';b.onclick=()=>{openPage('Projects');$('.filters').lastElementChild.click()};box.append(b)
 }
 }
 select.onchange=show;show()
}]
apps.Terminal=['terminal',el=>{
 el.classList.add('shell')
 el.innerHTML='<pre>RohithOS · portfolio shell\nType help for commands.</pre><form><span>rohith ~ $</span><input aria-label="Terminal command" autocomplete="off" spellcheck="false"></form>'
 const input=el.querySelector('input'),out=el.firstChild,history=[];let cursor=0
 input.focus();el.onclick=()=>input.focus()
 input.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();cursor=Math.min(history.length,Math.max(0,cursor+(e.key==='ArrowUp'?-1:1)));input.value=history[cursor]||''}}
 el.querySelector('form').onsubmit=e=>{
 e.preventDefault();const cmd=input.value.trim();if(!cmd)return;history.push(cmd);cursor=history.length;input.value=''
 const [verb,...rest]=cmd.toLowerCase().split(/ +/),arg=rest.join(' ')
 let result={help:'whoami, ls, skills, experience, education, contact, date, clear, exit\nopen '+Object.keys(apps).join(' | ')+'\nask <question>',whoami:pages['About me'][3][0][2],ls:pages.Projects[3].map(p=>p[0]).join('\n'),skills:pages.Skills[3].map(p=>p[2]).join('\n'),contact:'sunny20062509@gmail.com',date:india().toISOString().slice(0,16).replace('T',' ')+' IST',experience:pages.Experience[3].map(p=>p.slice(0,2).join(' · ')).join('\n'),education:pages.Education[3][0].join('\n')}[verb]
 if(verb==='exit')return leave()
 if(verb==='sudo'&&arg==='party'){leave();party=performance.now()+8000;notify('Secret command unlocked!');return}
 if(verb==='clear'){out.textContent='';return}
 if(verb==='open'){const app=Object.keys(apps).find(k=>k.toLowerCase()===arg);if(app){launch(app);result='Opened '+app}}
 if(verb==='ask')result=answer(arg)
 out.textContent+='\n$ '+cmd+'\n'+(typeof result==='string'?result:'Unknown command. Type help.');el.scrollTop=el.scrollHeight
 }
}]
apps.Code=['square-code',async el=>{
 el.classList.add('editor');el.innerHTML='<div class="choices"><select aria-label="Source file"></select><button>Reset</button><button>Download</button></div><textarea aria-label="Editable source" spellcheck="false"></textarea><small>Local copy · Changes here do not affect the website.</small>'
 const s=el.querySelector('select'),code=el.querySelector('textarea'),[reset,download]=el.querySelectorAll('button')
 for(const n of ['app.js','world.js','graphics.js','features.js','os.js','style.css'])s.add(new Option(n,n))
 const drafts={}
 async function loadFile(){const file=s.value;try{const value=drafts[file]??await (await fetch(file)).text();if(file===s.value)code.value=value}catch{code.value='Source unavailable. Reset to retry.'}}
 s.onchange=loadFile;code.oninput=()=>drafts[s.value]=code.value
 reset.onclick=()=>{delete drafts[s.value];loadFile()}
 download.onclick=()=>{const a=document.createElement('a');a.download=s.value;a.href=URL.createObjectURL(new Blob([code.value],{type:'text/plain'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
 await loadFile()
}]
apps.Activity=['hard-drive',async el=>{
 el.innerHTML='<h3>LeetCode</h3><p>50+ problems solved · Résumé count</p><h3>GitHub · Rohith20062509</h3><div class="repos">Loading public repositories…</div>'+links
 const box=el.querySelector('.repos')
 try{
 const get=async path=>{const r=await fetch('https://api.github.com/users/Rohith20062509'+path,{signal:AbortSignal.timeout(8500)});if(!r.ok)throw Error();return r.json()}
 const [user,repos]=await Promise.all([get(''),get('/repos?sort=pushed&per_page=12')])
 box.textContent=user.public_repos+' public repositories · '+user.followers+' followers'
 const h=document.createElement('h3');h.textContent='Recently updated';box.append(h)
 for(const repo of repos){
 const a=document.createElement('a');a.target='_blank';a.rel='noopener';a.textContent=repo.name+' · '+(repo.language||'Repository')+' · ★ '+repo.stargazers_count+' · '+repo.pushed_at.slice(0,10)
 a.href='https://github.com/Rohith20062509/'+encodeURIComponent(repo.name);box.append(a)
 }
 }catch{box.textContent='Live GitHub data unavailable. Browse the profile below.'}
}]
apps.Themes=['palette',el=>{
 el.innerHTML='<h3>Desktop wallpaper</h3><div class="choices"></div>'
 for(const name of ['orbit','sunset','midnight','room']){
 const b=document.createElement('button');b.textContent=name;b.className='swatch';b.dataset.wall=name;b.onclick=()=>wallpaper(name);el.lastChild.append(b)
 }
}]
apps.Ask=['bot',ask];apps.Arcade=['gamepad-2',arcade]
for(const [name,[icon]] of Object.entries(apps)){
 const b=document.createElement('button');b.id='app'+name;b.innerHTML=icons[icon]+name;b.onclick=()=>launch(name);$('#dock').append(b)
}

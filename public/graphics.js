// Orthographic camera matched to the Blender renders. Mesh coordinates use Z up.
const surface=$('#gl')
let gpu,program,ranges,depthProgram,depthMap,shadowBuffer
const vertex=`#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
out vec3 p,n,lightCoord;
uniform float angle;
uniform bool shadow;
void main(){
 p=position/5000.;n=normal/30000.;
 vec3 v=p-vec3(0,0,2.06);
 float c=cos(angle),s=sin(angle),f=s*v.x-c*v.y;
 vec3 camera=vec3((v.x*c+v.y*s)/5.24,(.8445*v.z-.53555*f)/4.621,-(.8445*f+.53555*v.z)/9.);
 vec3 L=normalize(vec3(.42,-.58,1.)),R=normalize(cross(vec3(0,0,1),L));
 vec3 sun=vec3(dot(v,R)/5.5,dot(v,cross(L,R))/5.5,-dot(v,L)/9.);
 lightCoord=sun*.5+.5;gl_Position=vec4(shadow?sun:camera,1.);
}`
const fragment=`#version 300 es
precision highp float;
in vec3 p,n,lightCoord;
out vec4 color;
uniform vec4 base;
uniform vec3 rgb;
uniform float daylight,lamp,led;
uniform sampler2D depths;
vec3 bulb(vec3 at,vec3 tint){
 vec3 v=at-p;
 return tint*(.11+max(0.,dot(normalize(n),normalize(v))))/(.34+dot(v,v));
}
void main(){
 float shadow=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 float depth=texture(depths,lightCoord.xy+vec2(i,j)/2048.).r;
 shadow+=step(lightCoord.z-.0014,depth)/9.;
 }
 vec3 normal=normalize(n);
 float key=max(0.,dot(normal,normalize(vec3(.42,-.58,1.))));
 vec3 l=mix(vec3(.32,.23,.57),vec3(.66,.65,.79),daylight);
 l+=vec3(1.,.83,.84)*key*(.2+.86*shadow);
 l+=bulb(vec3(-1.9,-.7,2.05),vec3(.13,.42,1.3));
 l+=bulb(vec3(-.82,1.91,1.6),vec3(2.,.76,.14))*lamp;
 l+=bulb(vec3(-2.26,-2.,3.4),rgb*1.55)*led;
 l+=bulb(vec3(-2.1,.43,2.89),vec3(1.5,.47,.08))*led;
 l+=bulb(vec3(1.,2.,3.33),vec3(.44,.3,1.1));
 float edge=min(p.x+3.,3.-p.y);
 l*=.63+.37*smoothstep(-.1,.58,edge);
 vec3 col=base.rgb*sqrt(l);
 col=mix(col,base.rgb*1.24+min(.33,base.a*.05),min(1.,base.a));
 color=vec4(col,1.);
}`
function pipeline(source){
 const g=gpu,pr=g.createProgram()
 for(const [kind,src] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,source]]){
  const shader=g.createShader(kind);g.shaderSource(shader,src);g.compileShader(shader)
  if(!g.getShaderParameter(shader,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(shader))
  g.attachShader(pr,shader)
 }
 g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))throw Error(g.getProgramInfoLog(pr))
 return pr
}
function channels(hex){return hex.slice(0,6).match(/../g).map(x=>parseInt(x,16)/255)}
async function prepare3d(){
 const g=gpu=surface.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true})
 if(!g)throw Error('WebGL unavailable')
 const [buf,items]=await Promise.all([fetch('room.bin').then(r=>r.arrayBuffer()),fetch('room.json').then(r=>r.json())])
 ranges=items
 program=pipeline(fragment);depthProgram=pipeline('#version 300 es\nprecision highp float;void main(){}')
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,buf,g.STATIC_DRAW)
 for(let i=0;i<2;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,3,g.SHORT,false,12,i*6)}
 g.enable(g.DEPTH_TEST)
 depthMap=g.createTexture();g.bindTexture(g.TEXTURE_2D,depthMap)
 g.texImage2D(g.TEXTURE_2D,0,g.DEPTH_COMPONENT24,2048,2048,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null)
 for(const p of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,p,g.NEAREST)
 shadowBuffer=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,shadowBuffer)
 g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,depthMap,0)
 g.drawBuffers([g.NONE]);g.readBuffer(g.NONE)
 g.viewport(0,0,2048,2048);g.useProgram(depthProgram);g.uniform1i(g.getUniformLocation(depthProgram,'shadow'),1)
 g.clear(g.DEPTH_BUFFER_BIT);g.drawArrays(g.TRIANGLES,0,buf.byteLength/12)
 g.bindFramebuffer(g.FRAMEBUFFER,null)
}
function draw3d(){
 const g=gpu,u=k=>g.getUniformLocation(program,k)
 const width=Math.min(2640,Math.round(room.clientWidth*Math.max(1.5,devicePixelRatio)))
 if(surface.width!==width){surface.width=width;surface.height=Math.round(width*97/110)}
 g.viewport(0,0,surface.width,surface.height);g.useProgram(program);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
 g.uniform1f(u('angle'),(45+(frame-6)*4)*Math.PI/180)
 g.uniform1f(u('daylight'),day?1:0);g.uniform1f(u('lamp'),+prefs.lamp);g.uniform1f(u('led'),+prefs.neon);g.uniform3fv(u('rgb'),channels(prefs.tint.slice(1)))
 let first=0
 for(const [mat,count] of ranges){
  let c=channels(mat),e=+mat.slice(6)||0
  if(e===1.1&&day){
   const red=parseInt(mat.slice(0,2),16),t=red>=130?(254-red)/124:1+(130-red)/109
   const a=channels(t<1?'ffd687':'f99576'),b=channels(t<1?'f99576':'4e78c5')
   c=a.map((v,i)=>v+(b[i]-v)*(t<1?t:t-1));e=1.38
  }
  if(['ff61c69','ffa9532','fe91475','ffbb498'].includes(mat)){c=prefs.neon?channels(prefs.tint.slice(1)):[.25,.23,.32];if(!prefs.neon)e=0}
  if(mat==='ffb65b3'&&!prefs.lamp){e=0;c=[.55,.4,.33]}
  g.uniform4f(u('base'),...c,e);g.drawArrays(g.TRIANGLES,first,count);first+=count
 }
}
async function mode3d(on){
 try{if(on&&!program)await prepare3d();live=on}
 catch{live=false;notify('WebGL is unavailable. Using rendered views.')}
 surface.hidden=!live;scene.style.visibility=live?'hidden':'visible'
 $('#turn').step=live?'.01':'1';render(frame)
}

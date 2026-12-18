import bpy as b,math as m,random,sys,json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
random.seed(4)
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES';s.cycles.samples=9;s.cycles.max_bounces=3;s.cycles.use_denoising=False
s.render.film_transparent=True;s.render.resolution_x=1100;s.render.resolution_y=970
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
s.world=b.data.worlds.new('World');s.world.color=(.24,.15,.48)
materials={}
def mat(c):
 if c in materials:return materials[c]
 a=b.data.materials.new(c);a.use_nodes=True;p=a.node_tree.nodes.get('Principled BSDF')
 rgb=[(int(c[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
 p.inputs['Base Color'].default_value=rgb
 if len(c)>6:p.inputs['Emission Color'].default_value=rgb;p.inputs['Emission Strength'].default_value=float(c[6:])
 materials[c]=a;return a
def obj(x,y,z,w,d,h,c,r=.025,t='b',rot=(0,0,0)):
 if t=='b':b.ops.mesh.primitive_cube_add(size=1)
 elif t=='s':b.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=.5)
 elif t=='c':b.ops.mesh.primitive_cylinder_add(vertices=28,radius=.5,depth=1)
 else:b.ops.mesh.primitive_cone_add(vertices=28,radius1=.5,radius2=r,depth=1)
 o=b.context.object;o.location=x,y,z;o.scale=w,d,h
 b.ops.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler=rot
 o.data.materials.append(mat(c))
 if t in 'bc' and r:
  a=o.modifiers.new('round','BEVEL');a.width=r;a.segments=3;a.harden_normals=True
  o.modifiers.new('smooth','WEIGHTED_NORMAL')
 return o
B=obj
def C(*a):return B(*a,0.012,'c')
def S(*a):return B(*a,0,'s')
def light(x,y,z,c,e,r):
 b.ops.object.light_add(type='POINT',location=(x,y,z));o=b.context.object;o.data.color=c;o.data.energy=e;o.data.shadow_soft_size=r;return o.data
P=m.pi
ink='221936';wood='a95939';cream='ffe0bc';pink='ff578e';gold='ffa334';mint='2bc995';blue='6646c9'
B(0,0,-.21,6.4,6.4,.36,'2a203b',.1)
B(0,0,-.29,6.28,6.28,.05,'ffaf593')
for i in range(16):B(0,i*.39-2.925,0,6.22,.388,.09,random.choice(['a45e40','ae7041','c27c4f']),.013)
B(-3.08,0,2.2,.2,6.35,4.5,'664762');B(0,3.08,2.2,6.35,.2,4.5,'393764')
for v in [0,4.45]:
 B(-3.08,0,v,.25,6.4,.1,'995849');B(0,3.08,v,6.4,.25,.1,'995849')
B(-2.92,0,.17,.09,6,.22,ink);B(0,2.92,.17,6,.09,.22,ink)
# The window and the city beyond it
def rod(p,q,r,col):
 a=Vector(p);v=Vector(q)-a
 o=B(*(a+v/2),r,r,v.length,col,0,'c')
 o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
def mix(a,b,t):
 return ''.join('%02x'%round(int(a[j:j+2],16)*(1-t)+t*int(b[j:j+2],16)) for j in (0,2,4))
def skyColor(i,day):
 t=i/46
 a,b,c=('ffd687','f99576','4e78c5') if day else ('fe785c','8246a3','152466')
 return mix(a,b,t*2) if t<.5 else mix(b,c,(t-.5)*2)
def bar(x,y,z,w,d,h,c):
 return B(x,y,z,w,d,h,c,0)
B(.75,2.91,2.8,4.13,.11,2.94,ink)
sky=[]
for i in range(47):
 sky.append(bar(.75,2.835,1.45+i*.059,3.91,.022,.060,skyColor(i,False)+'1.1'))
for i in range(32):
 x=random.uniform(-1.1,2.6)
 S(x,2.8,random.uniform(2.75,4.1),.02,.012,.02,'fff0d64')
S(1.49,2.79,3.48,.62,.026,.62,'ffda914')
for i in range(16):
 x=random.uniform(-.8,2.37);z=random.uniform(2.7,3.8)
 B(x,2.76,z,random.uniform(.13,.55),.017,.024,'ffa18a1',.01)
for i in range(21):
 x=-1.03+.176*i;h=random.uniform(.42,1.43)
 bar(x,2.73,1.44+h/2,.18,.02,h,'5a437e')
for i in range(16):
 x=-1.02+.235*i;h=random.uniform(.27,1.26)
 if i in (3,12):h=1.58;bar(x,2.695,1.52+h,.018,.02,.38,ink);S(x,2.69,1.73+h,.034,.034,.034,'ff55558')
 bar(x,2.68,1.44+h/2,.237,.03,h,random.choice(['241842','342458','292447']))
 for j in range(int(h/.125)):
  for k in [-.058,.058]:
   if random.random()<.52:bar(x+k,2.65,1.51+j*.125,.043,.015,.05,random.choice(['ffa34a3','ffa05b2','aac9ff2']))
for x in [-1.16,.1,1.04,2.69]:B(x,2.6,2.8,.066,.11,2.82,ink)
for z in [1.45,3.89,4.21]:B(.76,2.6,z,3.98,.11,.072,ink)
B(.76,2.59,1.39,4.21,.44,.13,wood)
for x in [-1.24,2.63]:
 for i in range(4):B(x+i*.102-.145,2.46+.05*(-1)**i,2.86,.15,.15,2.78,'527295',.07)
B(.73,2.53,4.26,4.45,.12,.095,wood)
# Timber slats, brass rail and a loop of bulbs
for i in range(26):
 y=-2.91+i*.222
 B(-2.958,y,1.78,.055,.185,3.52,'794745',.01)
for i in range(23):
 y=-3+i*.266
 z=4.39-.29*abs(m.sin(i*P/11))
 if i:rod(o,(-2.79,y,z),.018,ink)
 o=(-2.79,y,z)
 if i%2:S(-2.79,y,z-.055,.091,.091,.115,'ffbf6812')
for i in range(5):B(-2.88,-2.56+.25*i,1.94,.05,.14,.19,['f4bf77','ff7965','ffe0b0','70c8cb','ff956b'][i],.006,'b',(.08*(-1)**i,0,0))
def plant(x,y,z,f):
 B(x,y,z+.23*f,.52*f,.52*f,.46*f,cream,.63,'p')
 C(x,y,z+.46*f,.59*f,.59*f,.05*f,ink)
 for i in range(12):
  a=i*2.4
  B(x+.21*f*m.cos(a),y+.21*f*m.sin(a),z+f*(.72+.17*m.sin(i)),.22*f,.12*f,.78*f,random.choice(['22b987','54e68b','208561']),0,'s',(0,.84+.35*m.sin(i),a))
plant(-2.42,-2.62,.05,1.62);plant(-2.58,2.34,3.09,.75);plant(2.28,2.3,1.46,.75)
for k in range(3):
 for i in range(10-k*2):
  a=-2.36+.067*m.sin(i*1.12+k)
  y=2.12+.18*k
  z=3.42-i*.142
  B(a,y,z,.135,.22,.092,['25986c','85d34d','55be61'][i%3],0,'s',(.6*(-1)**i,.2,.23))
# desk
B(-2.18,-.18,1.26,1.48,4.2,.16,wood,.055)
for y in [-1.85,1.48]:
 B(-2.22,y,.65,1.23,.68,1.17,ink)
 for i in range(3):
  B(-1.59,y,.3+.35*i,.05,.62,.31,'854336');B(-1.545,y,.38+.35*i,.04,.21,.036,cream)
B(-2.86,-.18,1.35,.06,4,.055,'fe91475')
for y,w in [(-.79,1.68),(.79,1.31)]:
 B(-2.42,y,1.4,.49,.65,.09,ink);B(-2.48,y,1.65,.1,.1,.56,ink)
 B(-2.38,y,2.05,.13,w,1.01,ink,.05);B(-2.306,y,2.05,.022,w-.1,.9,'13143b.6')
 for j in range(11):
  yy=y-w*.38+.042*(j%4)
  bar(-2.29,y-w*.42,2.37-.067*j,.012,.02,.023,'9d81e41')
  for k in range(random.randint(2,4)):
   length=random.uniform(.056,.143)*w
   bar(-2.288,yy+length/2,2.37-.067*j,.012,length,.025,random.choice(['56e9ff2','fb62a72','9d84fd2','ffaa613']))
   yy+=length+.04
B(-1.84,-.53,1.36,.67,1.95,.03,ink)
for i in range(4):
 for j in range(12):B(-2+.09*i,-1.25+j*.097,1.4,.08,.085,.044,random.choice(['69c5cb1.5','244860','ffd6b1']))
S(-1.8,.23,1.42,.28,.15,.13,cream)
C(-1.8,1.35,1.5,.31,.31,.32,'ff9444');C(-1.8,1.35,1.66,.26,.26,.01,ink)
# A speaker, audio dials and a stack of notebooks
B(-2.47,-1.94,1.64,.41,.39,.6,ink,.04)
for z,r in [(1.55,.25),(1.84,.14)]:B(-2.245,-1.94,z,r,r,.032,'d79161',.008,'c',(0,P/2,0));B(-2.216,-1.94,z,r*.7,r*.7,.035,'342446',.012,'c',(0,P/2,0))
for j in range(3):
 B(-2.54,1.78,1.39+.097*j,.61,.47,.087,[mint,pink,gold][j])
 bar(-2.23,1.78,1.39+.097*j,.015,.4,.05,cream)
# chair
C(-.65,-.42,.48,.15,.15,.8,ink)
for i in range(5):
 a=i*P*.4;x=-.65+.42*m.cos(a);y=-.42+.42*m.sin(a)
 B((x-.65)/2,(y-.42)/2,.22,.55,.09,.09,ink,.03,'b',(0,0,a));S(x,y,.16,.16,.16,.2,ink)
B(-.65,-.42,.83,1,1,.23,'392958',.11);B(-.21,-.42,1.4,.24,1,1.37,'372750',.12,'b',(0,.16,0))
B(-.04,-.42,1.78,.1,.65,.24,blue,.05)
for y in [-.94,.1]:
 B(-.62,y,1.04,.09,.08,.41,ink);B(-.62,y,1.25,.6,.12,.1,ink)
# shelf
B(-2.7,.86,3.04,.58,3.7,.12,wood)
B(-2.54,.86,2.97,.05,3.5,.035,'ffbb498')
for i in range(8):
 h=random.uniform(.44,.8);y=.33+i*.185
 B(-2.65,y,3.1+h/2,.37,.169,h,[pink,mint,blue,gold,cream][i%5]);B(-2.458,y,3.24,.015,.15,.045,cream)
C(-2.64,-.48,3.19,.45,.45,.17,ink);C(-2.64,-.48,3.36,.105,.105,.25,gold)
B(-2.64,-.48,3.61,.45,.45,.43,'ffb538.5',.82,'p')
for y in [-.77,-.19]:
 b.ops.mesh.primitive_torus_add(major_radius=.13,minor_radius=.027,location=(-2.64,y,3.65),rotation=(0,P/2,0));b.context.object.data.materials.append(mat(gold))
b.ops.object.text_add(location=(-2.92,-1.98,3.37),rotation=(P/2,0,P/2))
t=b.context.object.data;t.body='</>';t.align_x='CENTER';t.align_y='CENTER';t.size=1.02;t.extrude=.018;t.bevel_depth=.012;t.materials.append(mat('ff61c69'))
# bed
B(1.61,.66,.34,2.43,4.04,.55,wood,.13);B(1.61,.67,.73,2.39,3.99,.37,cream,.18)
B(1.61,-.03,.93,2.46,2.73,.36,'276079',.17)
B(1.61,1.07,1.077,2.45,.4,.19,'719ca7',.088)
B(1.61,-1.02,1.079,2.49,.72,.18,'e48847',.085)
for j in range(7):
 B(1.61,-1.30+.088*j,1.172,2.34,.029,.012,'ffcb8f',.005)
for j in range(17):
 B(.51+j*.136,-1.361,1.005,.048,.054,.233,'edaf73')
for j in range(3):
 B(.8+j*.8,-1.381,.41,.74,.04,.29,'763b32')
 B(.8+j*.8,-1.41,.41,.21,.034,.03,gold)
B(1.61,2.742,.72,2.49,.12,1.39,wood,.056)

for y in [-1.07,-.95,.94]:B(1.61,y,1.109,2.22,.044,.015,'cb99ff')
for x in [1.04,2.15]:B(x,2,1,1.03,.82,.38,'ffe2b6',.18,'b',(.25,0,0))
B(1.62,1.64,1.19,.77,.38,.68,'f5a438',.17,'b',(-.24,0,.12))
# lamp
# Finish the laptop display and give the room a lit edge.
B(-3.08,3.08,4.458,.25,.25,.105,'995849',.015)
for i in range(7):
 z=.69-i*.065
 for off,w,col in [(-.12,.16,'fb89ff2'),(.12,.22,'77ffff2')]:
  B(.2+off+(i%3)*.035,-1.707+.202*(z-.5),z,w*(.85+.12*(i%3)),.012,.024,col,0,'b',(-.2,0,0))
for i in range(3):
 for j in range(10):B(-.1+.075*j,-2.04+i*.087,.215,.059,.065,.013,'a799bf',.002)
B(.24,-1.679,.50,.88,.021,.55,'191449.5',.01,'b',(-.2,0,0))
B(0,-3.199,-.215,6.19,.012,.024,'ffa9532')
B(3.199,0,-.215,.012,6.19,.024,'ffa9532')
for j in range(3):B(1.59,-1.07+j*.082,1.115,2.21,.025,.009,'e2bbff')
for y in [-.79,.79]:
 for j in range(3):S(-2.28,y-.39+j*.07,2.465,.015,.041,.041,['ff63772','ffe1442','32ff922'][j])
B(-.8,2.12,.51,1,1,.9,wood,.08);C(-.8,2.12,1.03,.46,.46,.1,gold);C(-.8,2.12,1.32,.06,.06,.6,gold)
B(-.8,2.12,1.69,.8,.8,.55,'ffb65b3',.32,'p')
# rug + laptop
for i,c in enumerate(['163b4c','f6bd75','265562']):C(.32,-1.93,.067+i*.022,2.5-i*.19,1.91-i*.145,.031,c)
B(.24,-1.98,.16,.98,.68,.07,'9d85b8');B(.24,-1.94,.2,.81,.39,.02,ink)
B(.24,-1.65,.5,.97,.053,.65,'422755',.026,'b',(-.2,0,0))
B(.24,-1.68,.5,.88,.02,.55,'151339.5',.01,'b',(-.2,0,0))
light(-2.27,-1.97,3.4,(1,.065,.29),65,.55);light(-1.92,.65,2.84,(1,.27,.05),75,.65)
light(-1.61,-.91,1.95,(.05,.42,1),55,.6);light(-.78,1.91,1.59,(1,.29,.045),110,.48)
light(.04,-1.98,.73,(.16,.19,1),22,.35)
window=light(1,2,3.2,(.52,.19,1),210,1.15)
key=light(2,-4,7,(1,.73,.7),910,3)
light(-4,0,6,(.48,.23,1),620,2)
light(5,3,4,(.28,.32,1),640,2)
b.ops.object.camera_add();cam=b.context.object;s.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=10.48
s.use_nodes=True;n=s.node_tree.nodes;l=s.node_tree.links;g=n.new('CompositorNodeGlare');g.glare_type='FOG_GLOW';g.quality='HIGH';g.threshold=1.65;g.size=7
l.new(n.get('Render Layers').outputs[0],g.inputs[0]);l.new(g.outputs[0],n.get('Composite').inputs[0])
# Record the original geometry for the real-time renderer
if 'export' in sys.argv:
 import struct
 dep=b.context.evaluated_depsgraph_get()
 groups={}
 for ob in s.objects:
  if ob.type not in ('MESH','FONT'):continue
  o=ob.evaluated_get(dep);mesh=o.to_mesh();mesh.calc_loop_triangles()
  key=ob.data.materials[0].name
  buf=groups.setdefault(key,bytearray())
  for tri in mesh.loop_triangles:
   for idx in tri.loops:
    loop=mesh.loops[idx];v=o.matrix_world @ mesh.vertices[loop.vertex_index].co
    norm=o.matrix_world.to_3x3() @ mesh.corner_normals[idx].vector
    buf.extend(struct.pack('<6h',*[int(a*5000) for a in v],*[int(a*30000) for a in norm.normalized()]))
  o.to_mesh_clear()
 with open('public/room.bin','wb') as out:
  for key,buf in groups.items():out.write(buf)
 json.dump([[k,len(v)//12] for k,v in groups.items()],open('public/room.json','w'))
 sys.exit()
for k in sys.argv[sys.argv.index('--')+1:]:
 i=int(k)%100
 if int(k)>=100:
  window.color=(1,.46,.22);window.energy=340;key.color=(1,.87,.68);key.energy=1700;s.world.color=(.67,.66,.82)
  for j,o in enumerate(sky):o.data.materials[0]=mat(skyColor(j,True)+'1.38')
 a=m.radians(45+(i-6)*4)
 cam.location=(10*m.sin(a),-10*m.cos(a),8.4);cam.rotation_euler=(Vector((0,0,2.06))-cam.location).to_track_quat('-Z','Y').to_euler()
 s.render.resolution_percentage=240 if i==6 else 160
 s.cycles.samples=8 if i==6 else 4;s.render.filepath='/tmp/r'+k+'.png';b.ops.render.render(write_still=True)

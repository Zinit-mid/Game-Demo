# Blender 4.3: blender -b -P tailor.py -- kenji_formal.glb
import bpy as b, sys
from math import pi,sin,cos
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=sys.argv[-1])
objs=b.data.objects
rig=objs['Rig']
for o in list(objs):
 if o.name not in ['Body','Rig','Top_shirt','Skin_shirt','Trousers','Shoes']:b.data.objects.remove(o,do_unlink=True)
for t in list(rig.animation_data.nla_tracks):rig.animation_data.nla_tracks.remove(t)
rig.animation_data.action=None
for a in list(b.data.actions):
 if not a.name.startswith(('Idle','Walk')):b.data.actions.remove(a)
 else:
  a.use_fake_user=True
  for c in list(a.fcurves):
   if 'Hips' in c.data_path and c.data_path.endswith('location'):
    base=c.keyframe_points[0].co.y;end=c.keyframe_points[-1].co.y
    if abs(end-base)>.15:
     for pt in c.keyframe_points:pt.co.y-=(end-base)*pt.co.x/a.frame_range[1]
rig.animation_data.action=b.data.actions['Idle_Rig']
def mat(name,c):
 m=b.data.materials.new(name);m.diffuse_color=(*c,1);m.roughness=.64;return m
blue=mat('Indigo',(.027,.087,.16));dark=mat('Leather',(.013,.021,.038));hair=mat('Ink',(.008,.005,.009));jade=mat('Jade',(.035,.29,.26));silk=mat('Azure',(.065,.224,.272));gold=mat('Brass',(.8,.46,.15));gold.metallic=.55
for name,m in [('Top_shirt',blue),('Shoes',dark),('Trousers',dark)]:
 objs[name].data.materials[0]=m
for m in [objs['Body'].data.materials[0],objs['Skin_shirt'].data.materials[0]]:
 bs=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
 for k in ['Normal','Roughness','Metallic']:
  for l in list(bs.inputs[k].links):m.node_tree.links.remove(l)
def bind(o,bone,m):
 o.data.materials.append(m)
 o.parent=rig
 o.vertex_groups.new(name='mixamorig:'+bone).add(range(len(o.data.vertices)),1,'REPLACE')
 o.modifiers.new('Rig','ARMATURE').object=rig
 for p in o.data.polygons:p.use_smooth=True
def fabric(name,rows,m,bone='Hips',fold=0):
 vs=[];fs=[];N=48
 for j,(z,w,d,y,x) in enumerate(rows):
  for i in range(N):
   t=2*pi*i/N;f=1+fold*sin(t*14)
   vs.append((x+w*f*sin(t),y+d*f*cos(t),z))
   if j:
    k=(j-1)*N+i;l=(j-1)*N+(i+1)%N;fs.append((k,k+N,l+N,l))
 mesh=b.data.meshes.new(name);mesh.from_pydata(vs,[],fs);o=objs.new(name,mesh);b.context.collection.objects.link(o);bind(o,bone,m)
def band(z,w,d,h,m,bone='Hips',y=0,x=0):
 fabric('Trim',[(z-h,w,d,y,x),(z+h,w,d,y,x)],m,bone)
def orb(pos,size,m,bone='Head'):
 b.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,location=pos)
 o=b.context.object;o.scale=size;b.ops.object.transform_apply(location=True,rotation=True,scale=True);bind(o,bone,m)
from math import exp,sqrt
import random
from mathutils import Vector
random.seed(17)
b.data.objects.remove(objs['Body'],do_unlink=True)
skin=mat('Skin',(.525,.28,.165))
pearl=mat('Linen',(.67,.63,.54)); silver=mat('Silver',(.49,.48,.43));silver.metallic=.54
slate=mat('Slate',(.068,.104,.148));blue.diffuse_color=(.024,.047,.077,1)
silk.diffuse_color=(.105,.163,.192,1)
rust=mat('Cinnabar',(.28,.043,.017));shine=mat('Locks',(.024,.017,.016));shadow=mat('Ebony',(.004,.004,.007))
def geo(name,vs,fs,m,bone='Head',uv=None):
 mesh=b.data.meshes.new(name);mesh.from_pydata(vs,[],fs);mesh.update()
 if uv:
  layer=mesh.uv_layers.new()
  for l in mesh.loops:layer.data[l.index].uv=uv[l.vertex_index]
 o=objs.new(name,mesh);b.context.collection.objects.link(o);bind(o,bone,m)
 return o
# Front landmarks on the 480-unit face chart. Ring width, front and back depth.
profile=[(-48,2,0,6),(-27,99,56,137),(12,152,104,204),(83,174,156,264),(150,172,175,287),(211,166,172,282),(270,151,171,264),(335,141,170,198),(385,128,171,138),(425,94,164,32),(452,54,158,-52),(463,21,135,-96),(465,1,108,-106)]
def section(y):
 for a,d in zip(profile,profile[1:]):
  if y<=d[0]:return [u+(v-u)*(y-a[0])/(d[0]-a[0]) for u,v in zip(a[1:],d[1:])]
def G(x,y,w,h):return exp(-(x/w)**2-(y/h)**2)
face=mat('An • face',(.5,.3,.18));face.use_nodes=True
nt=face.node_tree;tex=nt.nodes.new('ShaderNodeTexImage');tex.image=b.data.images.load(b.path.abspath('//face.png') if b.data.filepath else __import__('os').path.abspath('face.png'))
nt.links.new(tex.outputs[0],nt.nodes.get('Principled BSDF').inputs[0])
nt.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.69
vs=[];uv=[];fs=[];N=112
for j in range(121):
 y=-48+j*513/120;w,f,r=section(y)
 for i in range(N):
  t=2*pi*i/N;x=sin(t)*w;c=cos(t);u=abs(x)
  z=(f if c>0 else r)*c
  if c>0:
   z+= (15*G(u-86,y-260,54,38)-13*G(u-70,y-209,41,25)+13*G(u-68,y-172,57,20)+37*G(x,y-262,21,64)+37*G(x,y-297,22,19)+18*G(u-26,y-304,12,12)+13*G(x,y-370,50,29)+8*G(x,y-431,49,24)-5*G(x,y-370,40,4))*min(1,c*3)
  vs.append((x*.000478,-.022-z*.000478,1.565+(465-y)*.000478))
  uv.append(((240+x)/480,1-max(1,y)/480))
  if j:
   a=(j-1)*N+i;d=(j-1)*N+(i+1)%N;fs.append((a,a+N,d+N,d))
head=geo('An',vs,fs,face,uv=uv)
head.data.materials.append(skin)
for p in head.data.polygons:
 if p.center.y>-.025:p.material_index=1
for a in [-1,1]:
 orb((a*.078,-.021,1.663),(.015,.016,.031),skin)
 orb((a*.081,-.032,1.665),(.009,.005,.018),mat('Rose',(.37,.146,.094)))
fabric('Neck',[(1.463,.077,.068,0,0),(1.55,.055,.052,0,0),(1.64,.051,.059,-.01,0)],skin,'Neck')
# Tapered curved ribbons and piping
def cord(path,r,m,bone='Head',end=.08,n=6):
 ps=list(map(Vector,path));vs=[];fs=[]
 for j,p in enumerate(ps):
  t=(ps[min(len(ps)-1,j+1)]-ps[max(0,j-1)]).normalized()
  a=t.cross(Vector((0,1,0))).normalized() if j==0 else (a-t*a.dot(t)).normalized()
  q=t.cross(a);width=r*(1-(1-end)*(j/(len(ps)-1))**1.8)
  for i in range(n):
   phi=i*2*pi/n
   vs.append(tuple(p+width*(a*cos(phi)+q*sin(phi))))
   if j:
    k=(j-1)*n+i;l=(j-1)*n+(i+1)%n;fs.append((k,l,l+n,k+n))
 geo('Thread',vs,fs,m,bone)
def bez(pts):
 a,d,e,f=map(Vector,pts)
 return [a*(1-t)**3+d*3*t*(1-t)**2+e*3*t*t*(1-t)+f*t**3 for t in [i/13 for i in range(14)]]
orb((0,.024,1.727),(.099,.113,.114),hair)
orb((0,.067,1.81),(.05,.052,.046),hair)
for a in [-1,1]:
 for i in range(32):
  u=i/31
  cord(bez([(a*(.004+.056*u),-.096+.029*u,1.761-u*.018),(a*(.044+.038*u),-.103,1.825-u*.078),(a*(.103-.017*u),.016,1.854-u*.103),(0,.109,1.807)]),.008,random.choice([hair,hair,shadow,shine]))
 for i in range(8):
  u=i*.0015
  cord(bez([(a*(.036+u),-.079,1.79),(a*(.099-u),-.126,1.738),(a*(.068+u),-.066,1.648),(a*(.074+random.uniform(-.014,.02)),-.057,1.553+random.random()*.081)]),.0035 if i<4 else .00085,hair)
for i in range(46):
 x=random.uniform(-.055,.055);end=random.uniform(.93,1.33)
 cord(bez([(x,.064,1.725),(x*1.9,.155,1.48),(x,.25,1.26),(x*1.6+.043,.237+random.random()*.06,end)]),random.uniform(.006,.014),random.choice([hair,hair,shadow,shine]))
for i in range(18):
 x=random.uniform(-.032,.032)
 cord(bez([(x,.072,1.823),(x,.272,1.94),(x-.084,.226,1.53),(x+.066,.281,1.14+random.random()*.32)]),.011,hair)
for j in range(3):band(1.818+j*.012,.049,.045,.006,silver if j!=1 else rust,'Head',.066)
for a in [-1,1]:cord(bez([(0,.09,1.834),(.17*a,.199,1.81),(.093*a,.291,1.57),(.197*a,.215,1.44)]),.009,rust,'Head',.31)
orb((0,.038,1.866),(.046,.051,.05),hair)
for i in range(12):
 a=i*pi/6;cord(bez([(.035*sin(a),.044+.026*cos(a),1.823),(.055*sin(a+.3),.044+.046*cos(a+.3),1.88),(.043*sin(a+.6),.044+.041*cos(a+.6),1.91),(0,.044,1.92)]),.008,shine if i%3==0 else hair)
for i in range(3):band(1.836+.008*i,.056,.064,.004,silver if i!=1 else rust,"Head",.043)
for a in [-1,1]:
 for i in range(5):
  cord(bez([(.017*a,-.094,1.771),(.087*a,-.136,1.742),(.063*a,-.106,1.69),((.05+i*.005)*a,-.109,1.64+i*.015)]),.0015,hair)
# Overlapping coat, boots, brocade edging
sp='Spine2'
fabric('Jacket',[(1.06,.188,.145,0,0),(1.21,.204,.158,0,0),(1.354,.249,.178,0,0),(1.445,.259,.147,.002,0),(1.52,.109,.105,-.006,0)],blue,sp,.019)
for a in [-1,1]:
 side='Left' if a>0 else 'Right'
 for j,m in enumerate([pearl,silk,slate,silver]):
  pts=[]
  for i in range(24):
   t=i/23
   pts.append((1.12+.435*t,.024 if j<3 else .003,.013,-.164-.023*sin(t*pi)+.069*t**5-.003*a,a*(-.139+.192*t+.024*j)))
  fabric('Cross collar',pts,m,sp)
 for i in range(2):
  fabric('Cape',[(1.116+i*.084,.102,.174,.024,a*.302),(1.314,.125,.187,.02,a*.262),(1.447,.127,.155,.014,a*.211),(1.505,.094,.126,.01,a*.165)],slate if not i else blue,sp,.025)
 for i in range(4):
  band(1.199+i*.012,.116,.196,.002,silver if i==1 else silk,sp,.022,a*.287)
 # arm cuffs
 cord([(.471*a,-.012,1.175),(.501*a,-.03,1.14),(.561*a,-.066,1.073),(.588*a,-.081,1.046)],.069,dark,side+'ForeArm',.71,16)
 for j in range(4):
  t=j/4
  cord([((.49+.106*t)*a,-.021-.059*t,1.16-.117*t),((.495+.106*t)*a,-.023-.059*t,1.155-.117*t)],.071-.017*t,silver if j==0 else slate,side+'ForeArm',1,16)
 fabric('Boot',[(.055,.079,.09,-.015,.121*a),(.175,.076,.081,0,.12*a),(.387,.087,.099,0,.111*a),(.432,.084,.094,0,.111*a)],dark,side+'Leg',.038)
 for j in range(3):band(.393+j*.014,.089,.1,.004,slate,side+'Leg',0,.111*a)
# split skirt panels
for layer in range(3):
 vs=[];fs=[];n=74
 for j in range(14):
  t=j/13
  for i in range(n):
   u=i/(n-1);phi=(u-.5)*(6.19-(.55+.32*layer)*t)
   drape=(1+.044*sin(phi*17+t*1.5)+.019*sin(phi*31))* (1+.035*layer)
   x=sin(phi)*(.181+.144*t)*drape
   y=cos(phi)*(.155+.158*t)*drape+.054*t
   z=1.065-t*(.78-.14*layer+.027*sin(5*phi)-.152*(abs(phi)/pi)**4)
   vs.append((x,y,z))
   if i and j:
    k=j*n+i;fs.append((k-n-1,k-n,k,k-1))
 geo('Sash',vs,fs,[slate,silk,blue][layer],'Hips')
 for k in [0,n-1]:cord(vs[k::n],.0026,silver,'Hips',1)
 cord(vs[-n:],.0025,silver,'Hips',1)
for j in range(4):band(1.021+.033*j,.214,.187,.017,dark,'Spine')
for z in [1.013,1.06,1.126]:band(z,.216,.19,.003,silver,'Spine')
for rad,m,y in [(.042,silver,-.194),(.031,dark,-.206),(.017,jade,-.214)]:orb((0,y,1.067),(rad*1.25,.012,rad),m,'Spine')
cord([(.094,-.18,1.05),(.123,-.22,.972),(.138,-.25,.859)],.004,rust,'Hips',1)
cord([(.138+.034*sin(i*pi/18),-.25,.829+.034*cos(i*pi/18)) for i in range(37)],.009,jade,'Hips',1,10)
for i in range(13):cord([(.14,-.254,.80),(.148,-.257,.755),(.164+random.random()*.043,-.27,.60+random.random()*.06)],.004,rust,'Hips',.5)
# Silver crane stitching
for a in [-1,1]:
 for faceDir in [-1,1]:
  def thread(points,w=.002):
   cord([(a*(.265+x),.02+faceDir*(.189-1.9*x*x),1.31+z) for x,z in points],w,pearl,sp,.34)
  thread([(0,0),(-.022,.021),(-.024,.054),(-.035,.064),(-.061,.055)],.003)
  for j in range(8):
   thread([(0,0),(.022,.022),(.039+j*.005,.088-j*.007)],.0026)
   thread([(0,0),(-.023,-.005),(-.063+j*.006,-.044-j*.003)])
  for j in range(2):thread([(0,0),(.022,-.026),(.044+j*.014,-.06)])
# Join only new skinned pieces so the rig and UV sets stay intact.
b.ops.object.select_all(action='DESELECT')
for o in list(objs):
 if o.type=='MESH' and o.name not in ['An','Shoes','Top_shirt','Trousers','Skin_shirt']:
  o.select_set(True);b.context.view_layer.objects.active=o
b.ops.object.join()
b.context.object.name='Cloud silk'
b.ops.export_scene.gltf(filepath='hero.glb',export_format='GLB',export_animation_mode='ACTIONS',export_force_sampling=True,export_frame_step=3,export_image_format='JPEG',export_jpeg_quality=91)

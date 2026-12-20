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
fabric('Pleats',[(.57,.308,.297,.006,0),(.8,.247,.215,.005,0),(.99,.195,.157,0,0),(1.09,.182,.154,0,0)],blue,fold=.038)
for z,w,d,m in [(.58,.311,.299,gold),(.604,.308,.292,silk),(.62,.304,.287,gold)]:
 fabric('Brocade',[(z,w,d,.006,0),(z+.009,w,d,.006,0)],m,fold=.038)
band(1.04,.211,.176,.058,dark,'Spine')
for z in [.993,1.088]:band(z,.214,.178,.005,gold,'Spine')
orb((0,-.18,1.04),(.055,.015,.05),gold,'Spine')
orb((0,-.195,1.04),(.03,.008,.032),jade,'Spine')
for a in [-1,1]:
 # embroidered shoulder guards
 side='Left' if a>0 else 'Right'
 orb((a*.213,.017,1.452),(.117,.133,.074),silk,side+'Arm')
 band(1.449,.119,.136,.007,gold,side+'Arm',.017,a*.213)
for i in range(1):
 fabric('Mantle',[(1.16,.226,.168,-.009,0),(1.38,.267,.183,-.009,0),(1.47,.257,.15,0,0),(1.513,.103,.104,-.014,0)],blue,'Spine2',.014 if i==0 else .024)
band(1.505,.121,.112,.011,gold,'Spine2',-.014)
for i in range(2):
 band(1.174+i*.022,.236,.175,.005,gold if i==0 else silk,'Spine2',-.009)
for a in [-1,1]:
 # crossing lapels on front and decorative braids on shoulder blades
 for front in [-1,1]:
  pts=[]
  for k in range(16):
   t=k/15
   pts.append((1.205+t*.309,.019,.014,front*(.183+.019*sin(pi*t)-.068*t**5)-.01,a*(t*.174-.067)))
  fabric('Lapel',pts,silk if front==1 else gold,'Spine2')

# hair cap, crown, tied locks
orb((0,0,1.752),(.104,.118,.089),hair)
orb((0,.046,1.687),(.098,.071,.136),hair)
orb((0,.043,1.867),(.061,.065,.061),hair)
band(1.826,.057,.062,.017,gold,'Head',.039)
for a in [-1,1]:
 orb((a*.087,-.036,1.69),(.016,.048,.086),hair)
for i in range(-3,4):
 fabric('Lock',[(1.16+abs(i)*.046,.003,.003,.218,i*.029),(1.38,.024,.025,.206,i*.023),(1.55,.025,.029,.137,i*.018),(1.73,.023,.028,.083,i*.018)],hair,'Head')
b.ops.export_scene.gltf(filepath='an.glb',export_format='GLB',export_animation_mode='ACTIONS',export_force_sampling=True,export_frame_step=3,export_image_format='JPEG',export_jpeg_quality=84)

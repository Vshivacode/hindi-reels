from setkit import *
def dress(objects,g,role):
 shop=role.startswith('seth');worker=role=='tech'
 for o in objects:
  if 'casualsuit' in o.name:
   m=o.data.materials[1];p=m.node_tree.nodes.get('Principled BSDF');slot=p.inputs[0]
   for link in list(slot.links):m.node_tree.links.remove(link)
   slot.default_value=rgb('EBD199' if shop else 'AC713E' if worker else 'DED0A9')
   p.inputs['Roughness'].default_value=.81
 b.context.view_layer.update()
 eye=next(o for o in objects if o.name.startswith('Eyes_')).evaluated_get(b.context.evaluated_depsgraph_get())
 pts=[eye.matrix_world@v.co for v in eye.data.vertices]
 e=Vector([(min(p[i] for p in pts)+max(p[i] for p in pts))/2 for i in range(3)])
 if shop or worker:
  head=group(e,(.706 if worker else .31 if role=='seth' else -.034,0,.01 if worker else -.21 if role=='seth' else .09),g)
  for o in objects:
   if o.name.startswith('Hair_'):o.hide_render=True
  cols=['9B2716','C53911','E45618','A72815','DB3A0C','F08615'] if shop else ['C69E6C','F6DEA5','D6B680','EAD1A3','BF984F','EFE2BD']
  orb((0,.085,.085),(.106,.13,.074),cols[0],head)
  if worker:
   for j in range(5):
    a=j*.019
    orb((0,.082,.149+a*.25),(.079-a*.64,.093-a*.71,.013),cols[(j+1)%6],head,(0,.14,0))
  for j in range(8):
   line=[]
   for i in range(96):
    a=i*pi/48;f=1-.013*j-.019*max(0,j-4)**2
    x=.102*cos(a)*f;y=.081+.122*sin(a)*f;z=.058+j*.012+.016*cos(a+(.15 if j<4 else pi))+.003*sin(3*a+j*.11)
    line.append((x,y,z))
   wire(line,.015 if shop else .013,cols[j%6],head,True)
   wire([(x*1.142,.081+(y-.081)*1.12,z) for x,y,z in line],.0012,'FFB31D' if shop else '982C17',head,True)
  if shop:
   orb((.047,-.035,.089),(.013,.007,.018),gold,head);orb((.047,-.041,.089),(.008,.004,.011),green,head)
  else:
   for i in range(3):orb((-.095,.105,.048-.03*i),(.024,.025,.036),ivory,head)
 # Woven shoulder cloth with folded edges and knotted ends.
 top=1.481 if shop else 1.405 if worker else 1.358
 shades=['8F2019','C53320','F8BB57'] if not shop else ['772022','952326','F9B633']
 profile=[(.12,top-.43),(.124,top-.22),(.107,top-.08),(.07,top-.028),(.026,top),(-.032,top+.005),(-.086,top-.009),(-.123,top-.063),(-.153,top-.17),(-.166,top-.29),(-.16,top-.46),(-.166,top-.5)]
 from mathutils.bvhtree import BVHTree
 cloth=next(o for o in objects if 'casualsuit' in o.name)
 tree=BVHTree.FromObject(cloth,b.context.evaluated_depsgraph_get())
 verts=[];faces=[];colors=[]
 for j in range(75):
  for i in range(33):
   u=i/32-.5;x=.112+.098*u+.006*sin(.12*j)
   t=min(1,j/45);a=pi*t
   y=.15*cos(a);z=top-.124+.165*sin(a)
   if j>45:z-=(j-45)*.012
   center=Vector((x,0,top-.124 if j<=45 else z))
   v=Vector((0,y,z-center.z)).normalized()
   hit=tree.ray_cast(center+v*.36,-v,.36)[0]
   r=max(.122,(hit-center).length if hit else .12)
   if j>39:r=max(r,.17 if shop else .16)
   pt=center+v*(r+.016+.004*sin(u*25+j*.023))
   if j>55:pt.z+=.011*u+.003*cos(u*14)
   verts.append(tuple(pt))
   if i and j:
    h=j*33+i;faces.append((h-34,h-33,h,h-1));colors.append(2 if i in [2,4,29,31] or j in [63,65,70] else (i//5+j//6)%2)
   if j==74 and i%2==0:wire([pt,pt+Vector((.005,0,-.025))],.001,ivory,g)
 scarf=geo(verts,faces,shades[0],parent=g,smooth=True)
 for c in shades[1:]:scarf.data.materials.append(mat(c))
 for f,id in zip(scarf.data.polygons,colors):f.material_index=id
 scarf.modifiers.new('Cotton','SOLIDIFY').thickness=.002
 if role=='pintu':
  cloth.data.materials[0]=mat('E7DCC3')
  verts=[];faces=[]
  for j in range(33):
   t=j/32
   for i in range(96):
    a=i*pi/48;f=1+.055*sin(15*a+t*.73)+.02*sin(27*a-2*t)
    verts.append(((.166+.073*t)*cos(a)*f,.149*sin(a)*f,.94-.846*t+.014*cos(a*4)*t))
    if j:
     u=(j-1)*96+i;v=(j-1)*96+(i+1)%96;faces.append((u,u+96,v+96,v))
  o=geo(verts,faces,'E6D6AF',parent=g,smooth=True);o.data.materials.append(mat('982312'))
  for f in o.data.polygons:
   if f.index//96 in [28,30]:f.material_index=1

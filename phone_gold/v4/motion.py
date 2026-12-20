from setkit import *
def rig(k):
 import setkit as K,json
 s=K.s;c=s.camera;s.render.fps=30
 span=[32,23,33,49,38,49,43,36,42,51,33,38][k-1];s.frame_end=span
 aim,travel=[(.16,.27),(-.21,.32),(.12,.13),(-.21,.23),(.25,.28),(-.18,.29),(.22,.17),(.14,.20),(-.07,.12),(-.12,.22),(-.14,.12),(.14,.17)][k-1]
 origin=c.location.copy();rot=c.rotation_euler.copy();dist=c.data.dof.focus_distance
 target=origin+rot.to_matrix()@Vector((0,0,-dist))
 samples=[]
 for frame,u in [(1,-1),(span//2,0),(span,1)]:
  offset=Matrix.Rotation(aim*u,3,'Z')@(origin-target)*(1-u*travel)
  shift=Vector((0,-u*.066 if k==9 else .046*u if k==10 else 0,0))
  c.location=target+offset+shift
  c.rotation_euler=(Matrix.Rotation(aim*u,3,'Z')@rot.to_matrix()).to_euler('XYZ',rot)
  c.data.dof.focus_distance=offset.length
  for prop in ['location','rotation_euler']:c.keyframe_insert(data_path=prop,frame=frame)
  c.data.dof.keyframe_insert(data_path='focus_distance',frame=frame)
  samples.append([frame,*c.location])
 s.frame_set(span//2)
 (root/'work'/f'cam{k}.json').write_text(json.dumps(samples))
 if os.environ.get('SAVE_SCENE') and k==4:
  b.context.preferences.filepaths.save_version=0
  b.ops.wm.save_as_mainfile(filepath=str(root/'work'/f'shot{k}.blend'),compress=True)


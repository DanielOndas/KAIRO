"""Export a web derivative from the untouched Concept 001 Blender master."""
import bpy, sys
from pathlib import Path
bpy.context.scene.frame_set(1)
bpy.context.view_layer.update()
master=bpy.data.objects["KAIRO • MASTER"]
bpy.ops.object.select_all(action='DESELECT')
for ob in [master,*master.children_recursive]:
    ob.hide_set(False)
    ob.hide_viewport=False
    ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).parent/'kairo.glb'), export_format='GLB', use_selection=True, export_animations=False, export_apply=True, export_cameras=False, export_lights=False)

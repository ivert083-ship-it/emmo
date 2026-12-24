"""Phase-1 Pakistani suits made from Guriya's own weighted body surface.
Fitted bodices/sleeves and trousers copy source vertex weights; skirts are
continuous pleated meshes on the same 24-bone skeleton. No limb tubes/rings.
"""
import argparse, json, math, os, bpy
from mathutils import Vector
from mathutils.kdtree import KDTree

def cli():
    a=bpy.app
    argv=__import__("sys").argv
    argv=argv[argv.index("--")+1:] if "--" in argv else []
    p=argparse.ArgumentParser()
    p.add_argument("--base",required=True);p.add_argument("--out-dir",required=True)
    p.add_argument("--texture-dir",required=True);p.add_argument("--body-name",default="char1")
    return p.parse_args(argv)

def mat_for(name,path,metal,rough):
    im=bpy.data.images.load(path,check_existing=True);im.pack()
    m=bpy.data.materials.new(name);m.use_nodes=True
    n=m.node_tree.nodes;l=m.node_tree.links;b=n.get("Principled BSDF")
    t=n.new("ShaderNodeTexImage");t.image=im;t.interpolation="Linear"
    l.new(t.outputs["Color"],b.inputs["Base Color"])
    b.inputs["Metallic"].default_value=metal;b.inputs["Roughness"].default_value=rough
    if "Sheen Weight" in b.inputs:b.inputs["Sheen Weight"].default_value=.3
    return m

def group_weights(body,names):
    ids={g.name:g.index for g in body.vertex_groups}
    wanted={k:{ids[n] for n in v if n in ids} for k,v in names.items()}
    out={k:[0.0]*len(body.data.vertices) for k in names}
    for v in body.data.vertices:
        for a in v.groups:
            for k,gs in wanted.items():
                if a.group in gs and a.weight>out[k][v.index]:out[k][v.index]=a.weight
    return out

def uv_smart(obj):
    bpy.ops.object.select_all(action="DESELECT");obj.select_set(True)
    bpy.context.view_layer.objects.active=obj
    bpy.ops.object.mode_set(mode="EDIT");bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(island_margin=.018,area_weight=0.0,correct_aspect=True)
    bpy.ops.object.mode_set(mode="OBJECT");obj.select_set(False)

def uv_tailor(obj,name):
    while len(obj.data.uv_layers):obj.data.uv_layers.remove(obj.data.uv_layers[0])\n    uv=obj.data.uv_layers.new(name="UVMap");obj.data.uv_layers.active=uv
    for loop in obj.data.loops:
        co=obj.data.vertices[loop.vertex_index].co
        if name.startswith("Trouser"):
            side=1 if co.x>=0 else -1
            u=(math.atan2(co.y-2,co.x-side*10)/math.tau+.5)%1
            v=max(0,min(1,(co.z-10)/85))
        elif abs(co.x)>14:
            u=(math.atan2(co.y-2,co.z-110)/math.tau+.5)%1
            v=max(0,min(1,(abs(co.x)-14)/22))
        else:
            u=(math.atan2(co.y-2,co.x)/math.tau+.5)%1
            v=max(0,min(1,(co.z-102)/33))
        uv.data[loop.index].uv=(u,v)

def shell(body,arm,name,filter_fn,material,offset=.72,scale=None):
    src=body.data;faces=[];used=set()
    for p in src.polygons:
        if filter_fn(p):faces.append(p);used.update(p.vertices)
    if len(faces)<500:raise RuntimeError(f"{name}: only {len(faces)} faces")
    ids=sorted(used);remap={old:i for i,old in enumerate(ids)};verts=[]
    for old in ids:
        v=src.vertices[old];co=v.co.copy()
        if scale:
            t=max(0,min(1,(co.z-scale[0])/(scale[1]-scale[0])))
            f=scale[2]+(scale[3]-scale[2])*t;co.x*=f;co.y*=f
        no=v.normal.copy()
        if no.length>1e-8:co+=no.normalized()*offset
        # Very subtle fabric ease at the waist; the underlying topology stays continuous.
        if "Bodice" in name:
            co+=no.normalized()*(.16*math.sin(math.atan2(co.y,co.x)*10+co.z*.09)*math.sin((co.z-90)*.035))
        verts.append(tuple(co))
    polys=[tuple(remap[i] for i in p.vertices) for p in faces]
    me=bpy.data.meshes.new(name+"_Mesh");me.from_pydata(verts,[],polys);me.update()
    obj=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(obj);obj.parent=arm;obj.matrix_world=body.matrix_world.copy()
    for g in body.vertex_groups:obj.vertex_groups.new(name=g.name)
    for old,new in remap.items():
        for a in src.vertices[old].groups:
            if a.weight>1e-6:obj.vertex_groups[a.group].add([new],a.weight,"REPLACE")
    mod=obj.modifiers.new("Guriya_Armature","ARMATURE");mod.object=arm;mod.use_deform_preserve_volume=True
    obj.data.materials.append(material)
    uv_smart(obj)
    for p in obj.data.polygons:p.use_smooth=True
    return obj,len(faces)

def skirt(body,arm,name,material,top,bottom,rx0,ry0,rx1,ry1,pleats,amp):
    seg=72;rings=36;verts=[];uvs=[];faces=[]
    for j in range(rings+1):
        t=j/rings;ease=t**1.35;z=top+(bottom-top)*t
        rx=rx0+(rx1-rx0)*ease;ry=ry0+(ry1-ry0)*ease
        for i in range(seg+1):
            u=i/seg;a=math.tau*u
            fold=(.65+amp*t)*math.cos(a*pleats+1.4*t)+.55*math.cos(a*(pleats//2)-2.2*t)
            verts.append(((rx+fold)*math.cos(a),2+(ry+fold*.85)*math.sin(a),z+.7*math.sin(a*pleats*.5+1.8*t)*t))
            uvs.append((u,1-t))
    for j in range(rings):
        for i in range(seg):
            q=j*(seg+1)+i;faces.append((q,q+seg+1,q+1));faces.append((q+1,q+seg+1,q+seg+2))
    me=bpy.data.meshes.new(name+"_Mesh");me.from_pydata(verts,[],faces);me.update()
    uv=me.uv_layers.new(name="UVMap");me.uv_layers.active=uv
    for p in me.polygons:
        for li in p.loop_indices:uv.data[li].uv=uvs[me.loops[li].vertex_index]
        p.use_smooth=True
    obj=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(obj);obj.parent=arm;obj.matrix_world=body.matrix_world.copy()
    for g in body.vertex_groups:obj.vertex_groups.new(name=g.name)
    gs={g.name:g.index for g in obj.vertex_groups}
    for i in range(len(verts)):
        t=(i//(seg+1))/rings;h=.82-.18*t;leg=(1-h)*.5
        if "Hips" in gs:obj.vertex_groups[gs["Hips"]].add([i],h,"REPLACE")
        if "Spine01" in gs and t<.12:obj.vertex_groups[gs["Spine01"]].add([i],.18*(1-t/.12),"ADD")
        for n in ("LeftUpLeg","RightUpLeg"):
            if n in gs:obj.vertex_groups[gs[n]].add([i],leg,"ADD")
    mod=obj.modifiers.new("Guriya_Armature","ARMATURE");mod.object=arm;mod.use_deform_preserve_volume=True
    obj.data.materials.append(material)
    return obj

def dupatta(body,arm,name,material):
    tree=KDTree(len(body.data.vertices))
    for v in body.data.vertices:tree.insert(v.co,v.index)
    tree.balance();nu,nv=14,38;verts=[];uvs=[];faces=[]
    for j in range(nv+1):
        t=j/nv;cx=-17-2*t;cz=140-85*t;width=22+8*t
        for i in range(nu+1):
            u=i/nu;x=cx+(u-.5)*width;z=cz-2.8*math.sin(math.pi*u)+1.6*math.sin(t*math.pi*4)*(u-.5)
            co,near,_=tree.find(Vector((x,-14,z)));y=co.y-1.2-1.5*math.sin(math.pi*t)*(1-abs(u-.5)*2)-.8*math.sin(u*math.pi*6+t*2)
            verts.append((x,y,z));uvs.append((u,1-t))
    for j in range(nv):
        for i in range(nu):
            q=j*(nu+1)+i;faces.append((q,q+nu+1,q+1));faces.append((q+1,q+nu+1,q+nu+2))
    me=bpy.data.meshes.new(name+"_Mesh");me.from_pydata(verts,[],faces);me.update()
    uv=me.uv_layers.new(name="FabricUV")
    for p in me.polygons:
        for li in p.loop_indices:uv.data[li].uv=uvs[me.loops[li].vertex_index]
        p.use_smooth=True
    obj=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(obj);obj.parent=arm;obj.matrix_world=body.matrix_world.copy()
    for g in body.vertex_groups:obj.vertex_groups.new(name=g.name)
    gs={g.name:g.index for g in obj.vertex_groups}
    for i,(x,y,z) in enumerate(verts):
        _,near,_=tree.find(Vector((x,y,z)))
        for a in body.data.vertices[near].groups:
            n=body.vertex_groups[a.group].name
            if a.weight>1e-6 and n in gs:obj.vertex_groups[gs[n]].add([i],a.weight,"REPLACE")
    mod=obj.modifiers.new("Guriya_Armature","ARMATURE");mod.object=arm;mod.use_deform_preserve_volume=True
    obj.data.materials.append(material);return obj

def main():
    a=cli();os.makedirs(a.out_dir,exist_ok=True)
    bpy.ops.object.select_all(action="SELECT");bpy.ops.object.delete(use_global=False)
    bpy.ops.import_scene.gltf(filepath=os.path.abspath(a.base))
    body=bpy.data.objects.get(a.body_name)
    if not body or body.type!="MESH":raise RuntimeError("Body mesh not found: "+a.body_name)
    arm=next((m.object for m in body.modifiers if m.type=="ARMATURE" and m.object),None)
    if not arm:raise RuntimeError("Body has no armature")
    ea=arm.copy();ea.data=arm.data.copy();ea.name="Guriya_24_Bone_Armature";bpy.context.collection.objects.link(ea);ea.matrix_world=arm.matrix_world.copy()
    w=group_weights(body,{"torso":["Spine","Spine01","Spine02","neck"],"arms":["LeftArm","LeftForeArm","RightArm","RightForeArm","LeftShoulder","RightShoulder"],"legs":["Hips","LeftUpLeg","LeftLeg","RightUpLeg","RightLeg"],"head":["Head"]})
    c=[v.co for v in body.data.vertices]
    def torso(p):
        ids=p.vertices;z=sum(c[i].z for i in ids)/len(ids);x=sum(c[i].x for i in ids)/len(ids)
        return 102<z<155 and abs(x)<19 and sum(w["torso"][i] for i in ids)/len(ids)>.15 and sum(w["head"][i] for i in ids)/len(ids)<.1
    def arms(p):
        ids=p.vertices;z=sum(c[i].z for i in ids)/len(ids);x=sum(c[i].x for i in ids)/len(ids)
        return 87<z<137 and abs(x)>14 and sum(w["arms"][i] for i in ids)/len(ids)>.25
    def legs(p):
        ids=p.vertices;z=sum(c[i].z for i in ids)/len(ids)
        return 8<z<108 and sum(w["legs"][i] for i in ids)/len(ids)>.12
    specs=[
      ("bridal-red-zardozi","bridal-red-zardozi.png","lehenga",102,10,17,15,45,39,32,3.2),
      ("nikkah-ivory-mukesh","nikkah-ivory-mukesh.png","peshwas",112,10,17,15,42,37,28,2.5),
      ("daily-blue-floral","daily-blue-floral.png","daily",102,10,17,15,21,19,12,1.1)]
    report={"body":body.name,"armature":"24-bone source rig","items":[]}
    for ident,tex,kind,top,bot,rx,ry,hx,hy,pleats,amp in specs:
        mat=mat_for(ident+"_fabric",os.path.join(a.texture_dir,tex),.14 if kind!="daily" else .02,.38 if kind!="daily" else .52)
        parts=[];bodice,n= shell(body,ea,"Bodice_"+ident,lambda p:torso(p) or arms(p),mat)
        parts.append(bodice)
        if kind=="daily":
            parts.append(skirt(body,ea,"Straight_Kameez_Daman",mat,108,55,17,15,24,22,10,1.6))
            trouser,tn=shell(body,ea,"Trouser_"+ident,legs,mat,.7,(8,108,1.5,1.28));parts.append(trouser)
        else:
            parts.append(skirt(body,ea,"Flared_Skirt_"+ident,mat,top,bot,rx,ry,hx,hy,pleats,amp));tn=0
        parts.append(dupatta(body,ea,"Dupatta_"+ident,mat))
        for index,obj in enumerate(parts):
            obj.name=f"Guriya_{ident}_{index}"
            obj["wardrobe_id"]=ident;obj["rig_bones"]=24;obj["source_surface_weights"]=True
            sol=obj.modifiers.new("Fabric_Thickness","SOLIDIFY");sol.thickness=.45;sol.offset=0
        out=os.path.join(a.out_dir,ident+".glb")
        bpy.ops.object.select_all(action="DESELECT");ea.select_set(True)
        for obj in parts:obj.select_set(True)
        bpy.context.view_layer.objects.active=parts[0]
        bpy.ops.export_scene.gltf(filepath=out,export_format="GLB",use_selection=True,export_animations=False,export_skins=True,export_image_format="JPEG",export_materials="EXPORT",export_draco_mesh_compression_enable=False)
        size=os.path.getsize(out);report["items"].append({"id":ident,"file":out,"bytes":size,"bodiceFaces":n,"trouserFaces":tn,"meshParts":len(parts)})
        print("EXPORTED",ident,size,"bytes")
        for obj in parts:bpy.data.objects.remove(obj,do_unlink=True)
        bpy.data.materials.remove(mat,do_unlink=True)
    with open(os.path.join(a.out_dir,"generation-report.json"),"w") as f:json.dump(report,f,indent=2)
    print(json.dumps(report,indent=2))

if __name__=="__main__":main()

# Guriya base-layer prototype builder

`tools/blender/build_guriya_base_layers.py` is a conservative first garment-authoring step for a reviewed, genuinely skinned Blender body.

It creates two separate skinned GLB prototypes from selected body-surface regions:
- camisole shell
- leggings shell

It copies source vertex groups, binds each shell to the explicitly selected armature, adds a small Solidify thickness, and exports each as its own GLB. It refuses to proceed if the selected mesh lacks vertex groups, if the group names do not match the chosen armature bones, or if the body is not bound to that armature.

## Important boundary

These are body-surface underlayer prototypes, not production underwear patterns or finished fashion garments. They do not yet include garment ease, seams, hems, elastic, straps, lace, embroidery, cloth simulation, or proper tailoring. The profile assumes vertical local Z and must be visually checked against the actual source mesh before export. It must not be run on a non-canonical alternate character and then labelled as Guriya.

## Run only after source inspection and manual object review

```bash
blender -b reviewed-source.blend --python tools/blender/build_guriya_base_layers.py -- --body "Body" --armature "Armature" --output-dir reports/base-layers
```

Then run the GLB validator and inspect the exported models in front/back/side views and during Idle, Walk, Run, Dance and Twirl. Do not place prototypes in the production wardrobe manifest until the canonical skeleton is confirmed and the deformation review passes.

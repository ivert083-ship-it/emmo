import { build } from "esbuild";
import { mkdir, stat } from "node:fs/promises";
const entry="public/assets/guriya-3d-wardrobe.js",output="public/assets/guriya-3d-wardrobe.bundle.js";
await mkdir("public/assets",{recursive:true});
await build({entryPoints:[entry],outfile:output,bundle:true,format:"esm",platform:"browser",target:["es2022"],minify:true,treeShaking:true,legalComments:"inline",sourcemap:false});
const {size}=await stat(output);
if(size>1_500_000)throw new Error(`The Guriya viewer is too large for the phone: ${size} bytes`);
process.stdout.write(`Guriya viewer built locally (${size} bytes).\n`);

import { NodeIO } from "@gltf-transform/core";
import { resample, prune, dedup } from "@gltf-transform/functions";
let io = new NodeIO(),
  d = await io.read("an.glb");
await d.transform(resample({ tolerance: 0.001 }), dedup(), prune());
await io.write("hero.glb", d);

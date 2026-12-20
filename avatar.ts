import "@babylonjs/loaders/glTF/2.0/glTFLoader";
import "@babylonjs/loaders/glTF/glTFFileLoader";
import {
  ImportMeshAsync,
  Quaternion,
  Axis,
  TransformNode,
} from "@babylonjs/core";
import { node, shape, scene, lantern, V, gold, wood } from "./art";
import source from "./hero.glb?url";
export function player() {
  const root = node(),
    pivot = node(root),
    lamp = node(root, -0.32, 0.7, 0),
    blade = node(root);
  shape(root, 0, 0.022, 0, 0.88, 0.025, 0.64, "081423", 1);
  const bronze = "70422a",
    trim = "bd9c6a";
  shape(lamp, 0, 0, 0, 0.151, 0.192, 0.151, "ffba54", 10);
  for (let a of [-1, 1]) {
    shape(lamp, 0, a * 0.105, 0, 0.184, 0.026, 0.184, bronze, 10);
    shape(lamp, 0, a * 0.089, 0, 0.167, 0.008, 0.167, trim, 10);
    shape(lamp, a * 0.039, 0.191, 0, 0.008, 0.119, 0.008, bronze).rotation.z =
      a * 0.39;
  }
  shape(lamp, 0, 0.125, 0, 0.219, 0.045, 0.219, bronze, 3);
  shape(lamp, 0, 0.245, 0, 0.061, 0.009, 0.009, trim);
  for (let i = 0; i < 8; i++) {
    let bar = node(lamp);
    bar.rotation.y = (i * Math.PI) / 4;
    shape(bar, 0, 0, 0.078, 0.009, 0.19, 0.009, bronze);
    for (let a of [-1, 1])
      shape(bar, 0, a * 0.061, 0.079, 0.005, 0.078, 0.005, trim).rotation.z =
        0.81;
  }
  shape(blade, 0, 0.529, 0, 0.044, 0.867, 0.016, "bdcbd3");
  shape(blade, 0, 0.524, 0, 0.012, 0.846, 0.019, "879fad");
  shape(blade, 0, 1, 0, 0.043, 0.078, 0.015, "bdcbd3", 0.1);
  shape(blade, 0, 0.089, 0, 0.15, 0.037, 0.054, "8a7960", 1);
  shape(blade, 0, 0.078, 0, 0.074, 0.066, 0.064, trim, 1);
  shape(blade, 0, -0.035, 0, 0.031, 0.242, 0.031, wood, 10);
  for (let i = 0; i < 9; i++)
    shape(blade, 0, -0.141 + i * 0.024, 0, 0.034, 0.005, 0.034, trim, 10);
  shape(blade, 0, -0.169, 0, 0.044, 0.04, 0.044, "a59c87", 10);
  let facing = 0,
    walk = 0,
    blend = 0,
    raise = 0,
    cut = 0,
    rate = 0;
  const ready = ImportMeshAsync(source, scene, {
    pluginExtension: ".glb",
  }).then((r) => {
    const model = r.meshes[0];
    model.parent = pivot;
    let bone = (n: string) =>
      r.transformNodes.find((t) => t.name === "mixamorig:" + n)!;
    let left = bone("LeftHand"),
      right = bone("RightHand");
    const idle = r.animationGroups.find((g) => g.name.includes("Idle"))!,
      stride = r.animationGroups.find((g) => g.name.includes("Walk"))!;
    r.animationGroups.forEach((g) => g.stop());
    // Sample both clips on the simulation clock. Walk contains a fixed root offset.
    const channels = idle.targetedAnimations.map(({ target, animation }) => {
      const other = stride.targetedAnimations.find(
        (a) =>
          a.target === target &&
          a.animation.targetProperty === animation.targetProperty,
      );
      return {
        joint: target as TransformNode,
        prop: animation.targetProperty,
        idleClip: animation,
        walkClip: other?.animation,
      };
    });
    scene.onAfterAnimationsObservable.add(() => {
      for (const { joint, prop, idleClip, walkClip } of channels) {
        const a = idleClip.evaluate((rate * 60) % idle.to);
        const b =
          walkClip?.evaluate(((walk / (Math.PI * 2)) % 1) * stride.to) ?? a;
        if (prop === "rotationQuaternion")
          joint.rotationQuaternion = Quaternion.Slerp(a, b, blend);
        else if (prop === "position") {
          joint.position = V.Lerp(a, b, blend);
          if (joint.name.endsWith(":Hips")) {
            joint.position.z = 0;
            joint.position.x *= 0.55;
          }
        } else if (prop === "scaling") joint.scaling.copyFrom(a);
      }
      model.computeWorldMatrix(true);
      for (let [joint, motion] of [
        ["LeftArm", raise * 0.97],
        ["LeftForeArm", raise * 0.53],
        ["RightArm", cut * 1.68],
        ["RightForeArm", cut * 0.49],
      ] as [string, number][]) {
        let b = bone(joint);
        if (!b || !motion) continue;
        b.computeWorldMatrix(true);
        let local = V.TransformNormal(
          Axis.X,
          b.parent!.getWorldMatrix().clone().invert(),
        ).normalize();
        b.rotationQuaternion = Quaternion.RotationAxis(local, motion).multiply(
          b.rotationQuaternion!,
        );
      }
      for (const hand of [left, right]) {
        const ancestors: TransformNode[] = [];
        for (let n = hand.parent; n; n = n.parent)
          ancestors.unshift(n as TransformNode);
        ancestors.forEach((n) => (n as TransformNode).computeWorldMatrix(true));
      }
      let localPos = (t: TransformNode) =>
        V.TransformCoordinates(
          t.computeWorldMatrix(true).getTranslation(),
          root.computeWorldMatrix(true).clone().invert(),
        );
      lamp.position
        .copyFrom(localPos(left))
        .addInPlaceFromFloats(-0.035, -0.25, 0.06);
      blade.position
        .copyFrom(localPos(right))
        .addInPlaceFromFloats(0.026, -0.074, 0.035);
      blade.rotation.set(2.23 - cut * 1.4, cut * 1.9 + 0.12, -0.47);
    });
  });
  function pose(
    t: number,
    speed: number,
    swing: number,
    lit: boolean,
    roll: number,
    jump: number,
  ) {
    rate += 1 / 60;
    walk = t;
    blend += (speed - blend) * 0.18;
    raise += (Number(lit) - raise) * 0.18;
    cut = Math.sin(swing * Math.PI);
    const delta = root.rotation.y - facing;
    facing +=
      Math.atan2(Math.sin(delta), Math.cos(delta)) *
      (speed || swing ? 0.24 : 1);
    pivot.rotation.set(
      roll * 0.55 + speed * 0.055,
      facing - root.rotation.y + cut * 0.84,
      -roll * 0.16,
    );
    pivot.position.y = jump * 0.03;
  }
  return { root, lamp, pose, ready };
}

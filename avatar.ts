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
    lamp = lantern(root, -0.32, 0.7, 0, 0.52),
    blade = node(root);
  shape(root, 0, 0.022, 0, 0.88, 0.025, 0.64, "081423", 1);
  shape(blade, 0, 0.59, 0, 0.055, 1, 0.022, "d5edef");
  shape(blade, 0, 1.13, 0, 0.057, 0.1, 0.025, "d5edef", 0.1);
  shape(blade, 0, 0.095, 0, 0.24, 0.034, 0.056, gold);
  shape(blade, 0, -0.025, 0, 0.038, 0.25, 0.038, wood, 10);
  shape(blade, 0, -0.15, 0, 0.052, 0.05, 0.052, gold, 10);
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
        .addInPlaceFromFloats(0.04, -0.068, 0.045);
      blade.rotation.set(2.03 - cut * 1.4, cut * 1.9 - 0.17, -0.3);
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

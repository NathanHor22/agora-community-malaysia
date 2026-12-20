"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { CameraControls, ContactShadows, Environment, Lightformer, useGLTF } from "@react-three/drei";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import type { Manifest } from "./types";

// Models are authored in metres at real size; the scene works in centimetres.
const SCALE = 100;
const MM = 0.001 * SCALE;
const HOME = [7.5, 5, 23.25] as const;

// Blender (x, y, z) with Z up becomes glTF (x, z, -y) with Y up.
function blenderOffset([x, y, z]: [number, number, number]) {
  return new THREE.Vector3(x * MM, z * MM, -y * MM);
}

function normalise(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "_");
}

export type SceneProps = {
  manifests: Manifest[];
  explode: number;
  selected: string | null;
  focusObject: string | null;
  cloud: boolean;
  reducedMotion: boolean;
  onSelect: (group: string | null) => void;
  onHover: (group: string | null) => void;
  showCallouts: boolean;
  callouts: RefObject<Map<string, CalloutEls>>;
};

export type CalloutEls = { button: HTMLElement; path: SVGPathElement; dot: SVGCircleElement };

// Parts you can see while the kit is assembled.
const EXTERIOR = /glass|shell|keys|housing|focus|interaction_pcb|pir|kit_box|cable|sticker/;

type GroupEntry = {
  name: string;
  object: THREE.Object3D;
  base: THREE.Vector3;
  offset: THREE.Vector3;
  outward: THREE.Vector3;
  anchor: THREE.Vector3;
  reveal: number;
  lx: number;
  ly: number;
  w: number;
};

function Part({
  manifest,
  register,
}: {
  manifest: Manifest;
  register: (part: string, scene: THREE.Object3D) => void;
}) {
  const { scene } = useGLTF(`/models/${manifest.part}.glb`, "/draco/");
  useEffect(() => {
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    register(manifest.part, scene);
  }, [scene, manifest.part, register]);
  return <primitive object={scene} />;
}

function Rig({
  manifests,
  explode,
  selected,
  focusObject,
  cloud,
  reducedMotion,
  onSelect,
  onHover,
  showCallouts,
  callouts,
}: SceneProps) {
  const lastTouch = useRef(0);
  const tmp = useMemo(() => ({ v: new THREE.Vector3(), c: new THREE.Vector3() }), []);
  const root = useRef<THREE.Group>(null);
  const controls = useRef<CameraControls>(null);
  const pulse = useRef<THREE.Mesh>(null);
  const entries = useRef<Map<string, GroupEntry>>(new Map());
  const loaded = useRef(0);
  const current = useRef(0);
  const pulseTarget = useRef(new THREE.Vector3());
  const { invalidate, size } = useThree();

  const groupNames = useMemo(() => {
    const names = new Map<string, [number, number, number]>();
    for (const m of manifests) for (const g of m.groups) names.set(normalise(g.name), g.explode ?? [0, 0, 0]);
    return names;
  }, [manifests]);

  const register = useMemo(
    () => (_part: string, scene: THREE.Object3D) => {
      scene.traverse((o) => {
        const key = normalise(o.name);
        const offset = groupNames.get(key);
        if (offset && !entries.current.has(key)) {
          entries.current.set(key, {
            name: key,
            object: o,
            base: o.position.clone(),
            // Offsets are authored in world space; parts sit directly under the scaled root.
            offset: blenderOffset(offset).divideScalar(SCALE),
            outward: blenderOffset(offset).normalize(),
            anchor: o.worldToLocal(new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3())),
            reveal: 0,
            lx: 0,
            ly: 0,
            w: 0,
          });
        }
      });
      loaded.current += 1;
      invalidate();
    },
    [groupNames, invalidate],
  );

  const findGroup = (o: THREE.Object3D | null): string | null => {
    let node = o;
    while (node) {
      const key = normalise(node.name);
      if (entries.current.has(key)) return key;
      node = node.parent;
    }
    return null;
  };

  const findObject = (query: string): THREE.Object3D | null => {
    const q = normalise(query);
    let hit: THREE.Object3D | null = null;
    root.current?.traverse((o) => {
      if (!hit && normalise(o.name) === q) hit = o;
    });
    return hit;
  };

  // Frame the selected group, the route component, or the whole kit.
  useEffect(() => {
    const c = controls.current;
    if (!c || !root.current) return;
    const target = (focusObject && findObject(focusObject)) || (selected && entries.current.get(selected)?.object);
    const smooth = !reducedMotion;
    const t = window.setTimeout(
      () => {
        const wide = size.width > 900;
        if (focusObject && target) {
          // A route step: look in from the side so the layers do not hide the component.
          const p = new THREE.Box3().setFromObject(target).getCenter(new THREE.Vector3());
          c.setFocalOffset(0, wide ? 0 : 1.2, 0, smooth);
          c.setLookAt(p.x + 6.2, p.y + 3.4, p.z + 4.6, p.x, p.y, p.z, smooth);
        } else if (target) {
          const box = new THREE.Box3().setFromObject(target);
          c.setFocalOffset(wide ? 1.6 : 0, wide ? 0 : 1.4, 0, smooth);
          c.fitToBox(box, smooth, { paddingTop: 1.2, paddingBottom: 1.2, paddingLeft: 1.2, paddingRight: 1.2 });
        } else {
          // The whole kit, sitting right of the headline on wide screens and below it on phones.
          const d = (explode > 0.5 ? 31 : 15) * (wide ? 1 : 1.7);
          c.setFocalOffset(wide ? -d * 0.15 : 0, wide ? 0 : -d * 0.12, 0, smooth);
          c.setLookAt(d * 0.3, d * 0.2, d * 0.93, 0, 0, 0, smooth);
        }
      },
      reducedMotion ? 0 : 60,
    );
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, focusObject, reducedMotion, explode, size.width > 900]);

  useFrame((state, dt) => {
    const k = reducedMotion ? 1 : 1 - Math.exp(-dt * 6);
    current.current += (explode - current.current) * k;
    for (const e of entries.current.values()) {
      const lift = selected === e.name ? 0.25 : 0;
      e.object.position.copy(e.base).addScaledVector(e.offset, current.current + lift * current.current);
    }
    // Idle: circle the kit slowly until someone touches it.
    const cc = controls.current;
    const idle = performance.now() - lastTouch.current > 3500;
    if (cc && idle && !selected && !focusObject && !reducedMotion) cc.azimuthAngle += dt * 0.12;

    // Callouts: a leader line and a label per part, written straight into the DOM.
    // A label retracts when its part turns away from the camera or leaves the frame.
    const { width, height } = state.size;
    const cam = state.camera;
    const items: { e: GroupEntry; el: CalloutEls; x: number; y: number }[] = [];
    let cx = 0;
    let cy = 0;
    for (const e of entries.current.values()) {
      const el = callouts.current?.get(e.name);
      if (!el || !el.button || !el.path || !el.dot) continue;
      tmp.v.copy(e.anchor);
      e.object.updateWorldMatrix(true, false);
      e.object.localToWorld(tmp.v);
      tmp.c.copy(cam.position).sub(tmp.v).normalize();
      const facing = e.outward.lengthSq() < 1e-6 ? 1 : e.outward.dot(tmp.c);
      tmp.v.project(cam);
      const onScreen = Math.abs(tmp.v.x) < 0.9 && Math.abs(tmp.v.y) < 0.84 && tmp.v.z < 1;
      const open = current.current > 0.5 || EXTERIOR.test(e.name);
      const want = showCallouts && onScreen && open && facing > -0.12 && (!selected || selected === e.name);
      e.reveal += ((want ? 1 : 0) - e.reveal) * (reducedMotion ? 1 : 1 - Math.exp(-dt * (want ? 7 : 16)));
      const x = (tmp.v.x * 0.5 + 0.5) * width;
      const y = (-tmp.v.y * 0.5 + 0.5) * height;
      items.push({ e, el, x, y });
      cx += x;
      cy += y;
    }
    if (items.length) {
      cx /= items.length;
      cy /= items.length;
      for (const side of [-1, 1]) {
        const col = items
          .filter((i) => (i.x < cx ? -1 : 1) === side)
          .map((i) => ({ ...i, ty: i.y + (i.y - cy) * 0.45, tx: i.x + side * (96 + Math.abs(i.x - cx) * 0.3) }))
          .sort((a, b) => a.ty - b.ty);
        let floor = 78;
        for (const i of col) {
          if (i.e.reveal > 0.05) {
            i.ty = Math.max(i.ty, floor);
            floor = i.ty + 38;
          }
          i.ty = Math.min(i.ty, height - 30);
          const w = (i.e.w ||= i.el.button.offsetWidth) + 10;
          i.tx = side < 0 ? Math.max(i.tx, Math.min(w, i.x)) : Math.min(i.tx, Math.max(width - w, i.x));
          const k2 = i.e.lx === 0 || reducedMotion ? 1 : 1 - Math.exp(-dt * 10);
          i.e.lx += (i.tx - i.e.lx) * k2;
          i.e.ly += (i.ty - i.e.ly) * k2;
          const r = i.e.reveal;
          const ex = i.x + (i.e.lx - i.x) * r;
          const ey = i.y + (i.e.ly - i.y) * r;
          const bend = ex - side * Math.min(26, Math.abs(ex - i.x));
          i.el.path.setAttribute(
            "d",
            `M${i.x.toFixed(1)} ${i.y.toFixed(1)} L${bend.toFixed(1)} ${ey.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)}`,
          );
          i.el.path.style.opacity = String(r);
          i.el.dot.setAttribute("cx", i.x.toFixed(1));
          i.el.dot.setAttribute("cy", i.y.toFixed(1));
          i.el.dot.setAttribute("r", (3.5 * r).toFixed(2));
          const b = i.el.button;
          b.style.transform = `translate(${ex.toFixed(1)}px,${ey.toFixed(1)}px) translate(${side < 0 ? "-100%" : "0"},-50%) scale(${(0.9 + 0.1 * r).toFixed(3)})`;
          b.style.opacity = String(r);
          b.style.visibility = r < 0.03 ? "hidden" : "visible";
          b.style.pointerEvents = r > 0.6 ? "auto" : "none";
        }
      }
    }

    if (pulse.current) {
      const target = focusObject ? findObject(focusObject) : null;
      pulse.current.visible = Boolean(target);
      if (target) {
        new THREE.Box3().setFromObject(target).getCenter(pulseTarget.current);
        if (cloud) pulseTarget.current.y += 3.2;
        pulse.current.position.lerp(pulseTarget.current, reducedMotion ? 1 : 1 - Math.exp(-dt * 4));
        const s = 0.1 + (reducedMotion ? 0 : 0.025 * Math.sin(performance.now() / 180));
        pulse.current.scale.setScalar(s);
      }
    }
  });

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover(findGroup(e.object));
    document.body.style.cursor = "pointer";
  };
  const out = () => {
    onHover(null);
    document.body.style.cursor = "";
  };
  const click = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 4) return; // a drag, not a click
    e.stopPropagation();
    onSelect(findGroup(e.object));
  };

  return (
    <>
      <color attach="background" args={["#f3f2ee"]} />
      <Environment resolution={256}>
        <Lightformer intensity={3.2} position={[0, 8, 4]} scale={[14, 6, 1]} rotation-x={-Math.PI / 2} />
        <Lightformer intensity={1.6} position={[-9, 3, 4]} scale={[6, 8, 1]} rotation-y={Math.PI / 2} />
        <Lightformer intensity={1.1} position={[9, 2, -2]} scale={[6, 8, 1]} rotation-y={-Math.PI / 2} />
        <Lightformer intensity={0.7} position={[0, 2, 12]} scale={[16, 6, 1]} />
        <Lightformer intensity={0.5} color="#ffd9c2" position={[0, -6, 0]} scale={[12, 12, 1]} rotation-x={Math.PI / 2} />
      </Environment>
      <directionalLight position={[4, 9, 6]} intensity={1.4} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
      <group ref={root} scale={SCALE} onPointerOver={over} onPointerOut={out} onClick={click}>
        {manifests.map((m) => (
          <Part key={m.part} manifest={m} register={register} />
        ))}
      </group>
      <mesh ref={pulse} visible={false}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshBasicMaterial color="#00c2ff" toneMapped={false} />
      </mesh>
      <ContactShadows position={[0, -2.9, 0]} scale={40} blur={2.4} opacity={0.32} far={8} resolution={1024} />
      <CameraControls
        ref={controls}
        makeDefault
        onStart={() => {
          lastTouch.current = Number.MAX_SAFE_INTEGER;
        }}
        onEnd={() => {
          lastTouch.current = performance.now();
        }}
        minDistance={1.2}
        maxDistance={30}
        dollySpeed={0.6}
        smoothTime={reducedMotion ? 0 : 0.35}
      />
    </>
  );
}

export default function KitScene(props: SceneProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [HOME[0], HOME[1], HOME[2]], fov: 32, near: 0.05, far: 200 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onPointerMissed={() => props.onSelect(null)}
    >
      <Rig {...props} />
    </Canvas>
  );
}

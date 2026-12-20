"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Component, useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { ids, steps, type Poses } from "./assemblyLayout";

type Props = {
  poses: Poses;
  bounds: { width: number; height: number };
  step: number;
  phase: number;
  reduced: boolean;
  active: boolean;
  ready: (value: boolean) => void;
};

// Keep the hero's geometry independent of the exploded positions in the kit explorer.
const sources = ["host_boards", "host_shell", "camera", "interaction"].map((name) => "/models/" + name + ".glb?desk");

function createModels([boards, shell, camera, sensors]: { scene: THREE.Group }[]) {
  return ids.map((id) => {
    const source = id === "host_shell" ? shell.scene : id === "camera" ? camera.scene :
      id === "interaction" ? sensors.scene : boards.scene.getObjectByName(id)!;
    source.updateWorldMatrix(true, true);
    const copy = source.clone();
    if (source.parent) copy.applyMatrix4(source.parent.matrixWorld);
    const leds: THREE.MeshStandardMaterial[] = [];
    if (id === "interaction") {
      copy.traverse((node) => {
        if (!(node instanceof THREE.Mesh)) return;
        const light = (original: THREE.MeshStandardMaterial) => {
          if (original.name !== "interaction_led_emissive") return original;
          const material = original.clone();
          material.color.set(0x223243);
          material.toneMapped = false;
          leds.push(material);
          return material;
        };
        node.material = Array.isArray(node.material) ? node.material.map(light) : light(node.material);
      });
    }
    const bounds = new THREE.Box3().setFromObject(copy);
    const origin = bounds.getCenter(new THREE.Vector3());
    const extent = bounds.getSize(new THREE.Vector3());
    const pivot = new THREE.Group();
    pivot.add(copy);
    const root = new THREE.Group();
    root.add(pivot);
    const back = copy.getObjectByName("host_backplate");
    const flex = id === "host_amoled" ? new THREE.Group() : null;
    if (flex) {
      // Fold the display tail about its lower seam, keeping the plug and foil together.
      flex.position.set(0, -0.0206, 0.0045);
      pivot.add(flex);
      for (const name of ["fpc", "stiffener", "btb_plug", "label"]) {
        const piece = copy.getObjectByName("host_amoled_" + name);
        if (piece) flex.attach(piece);
      }
    }
    return {
      id, root, pivot, origin, back, flex, leds, extent: Math.max(extent.x, extent.y, extent.z),
      backRest: back?.position.clone(), position: new THREE.Vector3(), rotation: new THREE.Euler(),
      orient: new THREE.Quaternion(), centre: new THREE.Vector3(), first: true, mounted: false, travel: 1,
    };
  });
}

function animate(
  models: ReturnType<typeof createModels>, poses: Poses, step: number, phase: number, reduced: boolean,
  size: { width: number; height: number }, t: number, dt: number,
) {
  for (const m of models) {
    const p = poses[m.id];
    const visible = step >= 5 || (m.id !== "camera" && m.id !== "interaction");
    m.root.visible = visible;
    if (!visible) { m.first = true; continue; }
    const mounted = !p.loose;
    if (m.mounted !== mounted) {
      m.mounted = mounted;
      m.travel = mounted && !m.first ? 0 : 1;
    }
    // A connector seats only on release. Until then the lifted component follows the hand.
    const alpha = reduced || m.first || p.held ? 1 : 1 - Math.exp(-dt * 14);
    m.first = false;
    m.travel = reduced ? 1 : Math.min(1, m.travel + dt * 2.6);
    const settle = Math.sin(Math.PI * m.travel);
    const float = reduced || !p.loose || p.held ? 0 : Math.sin(t * 1.15 + m.extent * 800) * 3;
    const slide = m.id === "camera" ? -1 : m.id === "interaction" ? 1 : 0;
    m.position.set(
      p.x - size.width / 2 + slide * settle * p.size * 0.14,
      size.height / 2 - p.y + float + (slide ? 0 : settle * p.size * 0.07),
      p.depth + (slide ? 0 : settle * 25),
    );
    m.root.position.lerp(m.position, alpha);
    m.rotation.set(p.pitch, p.yaw + (m.id === "camera" ? settle * 0.72 : 0), p.roll);
    m.root.quaternion.slerp(m.orient.setFromEuler(m.rotation), alpha);
    // All GLBs use the same metre-space origin once joined. Loose pieces rotate about themselves.
    const scale = p.size / (p.loose ? m.extent : 0.045);
    m.root.scale.setScalar(THREE.MathUtils.lerp(m.root.scale.x, scale, alpha));
    m.centre.copy(m.origin).multiplyScalar(p.loose ? -1 : 0);
    m.pivot.position.lerp(m.centre, alpha);
    if (m.flex) {
      const angle = p.loose ? (p.held ? -1.9 : -0.68) : 0;
      m.flex.rotation.x = THREE.MathUtils.lerp(m.flex.rotation.x, angle, alpha);
    }
    if (m.back && m.backRest) {
      m.back.position.copy(m.backRest);
      m.back.position.z -= settle * 0.021;
      m.back.position.y -= settle * 0.016;
    }
    m.leds.forEach((light, i) => {
      light.emissive.set(phase === 3 ? 0xff762b : 0x00c8ff);
      light.emissiveIntensity = step !== steps.length ? 0 :
        reduced || phase < 0 || phase === 4 ? 1.3 : 2.3 + 2.1 * Math.sin(t * 9 + i * 1.4);
    });
  }
}

function Hardware({ poses, bounds, step, phase, active, reduced, ready }: Props) {
  const [boards, shell, camera, sensors] = useGLTF(sources, "/draco/");
  const models = useMemo(() => createModels([boards, shell, camera, sensors]), [boards, shell, camera, sensors]);
  const invalidate = useThree((state) => state.invalidate);
  const settleUntil = useRef(0);

  useEffect(() => {
    if (!active) return;
    settleUntil.current = performance.now() + 590;
    invalidate();
  }, [active, reduced, invalidate, poses, phase]);

  useEffect(() => {
    // A slow float needs far fewer frames than moving a connector under a finger.
    if (!active || reduced || step === steps.length) return;
    const timer = setInterval(() => invalidate(), 55);
    return () => clearInterval(timer);
  }, [active, reduced, invalidate, step]);

  useEffect(() => {
    ready(true);
    return () => models.forEach((m) => m.leds.forEach((led) => led.dispose()));
  }, [ready, models]);

  useFrame(({ clock }, dt) => {
    // The canvas has an overscan margin for dragging. Its centre is the stage centre.
    animate(models, poses, step, phase, reduced, bounds, clock.elapsedTime, Math.min(dt, 0.09));
    if (!reduced && (performance.now() < settleUntil.current || (phase >= 0 && phase < 4))) invalidate();
  });

  return models.map((m) => <primitive key={m.id} object={m.root} dispose={null} />);
}

// The GLB previews and drag targets continue to work if a model fails to load.
class ModelBoundary extends Component<{ children: ReactNode; fail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.fail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function PartsCanvas(props: Props) {
  const supported = useMemo(() => !!document.createElement("canvas").getContext("webgl2"), []);
  if (!supported) return null;
  return (
    <ModelBoundary fail={() => props.ready(false)}>
      <Canvas orthographic resize={{ offsetSize: true }} camera={{ zoom: 1, position: [0, 0, 650], near: 0.1, far: 1500 }}
        frameloop={props.active ? "demand" : "never"} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
        <ambientLight intensity={1.85} />
        <directionalLight position={[3, 5, 5]} intensity={2.45} />
        <directionalLight position={[-4, 1, 2]} intensity={0.65} />
        <Hardware {...props} />
      </Canvas>
    </ModelBoundary>
  );
}

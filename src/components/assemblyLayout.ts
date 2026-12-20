// Positions are in CSS pixels. The WebGL scene and pointer targets share this layout.
export const parts = {
  host_baseboard: "Base board",
  host_coreboard: "Core board",
  host_speaker: "Speaker",
  host_battery: "Battery",
  host_amoled: "Display",
  host_shell: "Enclosure",
  camera: "Camera",
  interaction: "Interaction module",
};
export type Part = keyof typeof parts;
export const ids = Object.keys(parts) as Part[];
export const steps = [
  { part: "host_speaker", hint: "Drag the speaker onto the base board" },
  { part: "host_battery", hint: "Fit the battery below the speaker" },
  { part: "host_amoled", hint: "Connect the display to the core board" },
  { part: "host_coreboard", hint: "Bring the screen and its board over to the base" },
  { part: "host_shell", hint: "Slide the case over the boards" },
  { part: "camera", hint: "Plug the camera into the left side" },
  { part: "interaction", hint: "Slide the sensor board into the right side" },
] as const;

export type Point = { x: number; y: number };
export type Drag = Point & { id: Part; undo: boolean };
export type Pose = Point & {
  size: number; // equivalent width of the 45 mm host, or maximum loose-part dimension
  loose: boolean;
  held: boolean;
  yaw: number;
  roll: number;
  pitch: number;
  depth: number;
};
export type Poses = Record<Part, Pose>;

export function layout(width: number, height: number, step: number, drag: Drag | null) {
  const narrow = width < 560;
  const joined = step >= 4;
  const complete = step === steps.length;
  const size = Math.min(width * (narrow ? 0.25 : 0.208), height * 0.62, 196);
  const scale = joined ? Math.min(size * 1.16, height * 0.65, width * (narrow ? 0.30 : 0.217)) : size;
  const middle = width / 2;
  const y = height * (complete && narrow ? 0.33 : 0.46);
  const finishedX = narrow ? middle - scale * 0.2 : width * 0.255;
  const base = complete ? finishedX : joined ? middle : middle - size * 0.65;
  const core = joined ? base : middle + size * 0.65;
  const edge = width * (narrow ? 0.107 : 0.117);
  const top = height * 0.225;
  const low = height * 0.69;
  const looseSize = Math.min(size * 0.72, edge * 1.58, height * 0.363);
  const current = steps[step]?.part;
  const last = steps[step - 1]?.part;
  const loose = (x: number, y: number, size: number, roll: number): Pose => ({
    x, y, size, loose: true, pitch: 0.22, yaw: roll * 2.2, roll, depth: 80, held: false,
  });
  const stack = (x: number): Pose => ({
    x, y, size: scale, loose: false, held: false, depth: 0,
    yaw: complete ? 0 : joined ? -0.21 : x < middle ? 0.16 : -0.18,
    pitch: complete ? 0 : 0.18, roll: complete ? 0 : joined ? -0.035 : x < middle ? 0.068 : -0.07,
  });
  const poses: Poses = {
    host_baseboard: stack(base),
    host_coreboard: stack(core),
    host_speaker: step >= 1 ? stack(base) : loose(edge, top, looseSize * 0.84, 0.14),
    host_battery: step >= 2 ? stack(base) : loose(edge, low, looseSize * 0.83, -0.12),
    host_amoled: step >= 3 ? stack(core) : loose(width - edge, top, looseSize * 0.87, -0.12),
    host_shell: step >= 5 ? stack(base) : loose(width - edge, joined ? y : low, looseSize, 0.12),
    camera: step >= 6 ? stack(base) : loose(edge, y, size * 0.78, 0.13),
    interaction: step >= 7 ? stack(base) : loose(width - edge, y, size * 0.85, -0.1),
  };

  // Socket locations on the authored boards. The speaker and cell also accept drops
  // over their bodies, so nobody has to hit a 2 mm plug on a phone.
  const at = (x: number, dx = 0, dy = 0) => ({ x: x + dx * scale / 45, y: y + dy * scale / 45 });
  const sockets = [
    at(base, 13, 15), at(base, -13, 15), at(core, 11, 10), at(base, 0, -6),
    at(base), at(base, -22), at(base, 22),
  ];
  const seats: Record<Part, Point> = {
    host_baseboard: at(base), host_coreboard: at(core),
    host_speaker: at(base, -1, -15), host_battery: at(base, 1, 3),
    host_amoled: at(core), host_shell: at(base), camera: at(base, -31), interaction: at(base, 41),
  };
  const socket = sockets[step];
  const target = current === "host_coreboard" ? at(base) : current && seats[current];
  const radius = Math.max(34, size * 0.43);
  const buttons = ids.map((id) => {
    const pose = poses[id];
    const seat = pose.loose ? { x: pose.x, y: pose.y } : seats[id];
    const ready = id === current;
    const remove = id === last && step !== 3;
    const enabled = ready || remove || pose.loose;
    const small = id === "host_speaker" || id === "host_battery";
    const side = id === "camera" || id === "interaction";
    const visible = !side || step >= 5;
    const w = Math.max(44, pose.loose ? pose.size * (side ? 0.76 : 1) : scale * (id === "interaction" ? 0.82 : small || side ? 0.52 : 0.94));
    return { id, ready, remove, enabled, visible, ...seat, w, h: side ? Math.max(48, scale * 0.77) : w };
  });
  const origin = buttons.find((b) => b.id === drag?.id);
  let valid = false;
  if (drag && origin) {
    const x = origin.x + drag.x, centreY = origin.y + drag.y;
    const distance = (p: Point) => Math.hypot(x - p.x, centreY - p.y);
    valid = drag.undo
      ? Math.hypot(drag.x, drag.y) > Math.max(48, scale * 0.53)
      : drag.id === current && (distance(target) < radius || distance(socket) < radius || (step < 5 && distance(at(step === 2 ? core : base)) < radius * 0.86));
    const resist = !drag.undo && drag.id !== current && socket && distance(socket) < radius;
    for (const id of ids) {
      if (id !== drag.id && !(drag.id === "host_coreboard" && id === "host_amoled" && step >= 3)) continue;
      const p = poses[id];
      p.x += drag.x * (resist ? 0.83 : 1);
      p.y += drag.y * (resist ? 0.83 : 1);
      p.held = true;
      p.depth += 165;
      p.yaw = valid ? 0 : -0.22;
      p.pitch = valid ? 0.08 : 0.3;
      p.roll = 0;
    }
  }
  return { buttons, poses, socket, valid, scale, base, y };
}

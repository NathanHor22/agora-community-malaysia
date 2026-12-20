"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { event } from "@/content/event";
import { layout, parts, steps, type Drag, type Part, type Point } from "./assemblyLayout";
import SignalField from "./SignalField";

const PartsCanvas = dynamic(() => import("./PartsCanvas"), { ssr: false });
// Centre and width of each transparent GLB preview in units of one host width.
// The same drag and stacking rules work while WebGL loads or when it is unavailable.
const preview = {
  host_amoled: [0, 0.015, 0.925, 3], host_coreboard: [0, 0.024, 0.959, 2],
  host_speaker: [0.058, -0.045, 0.844, 1], host_battery: [-0.039, 0.158, 0.558, 1],
  host_baseboard: [0, 0, 1.004, 0], host_shell: [0, 0, 1.032, 4],
  camera: [-0.644, 0, 1.007, 5], interaction: [0.915, 0, 1.094, 5],
};
const dialogue = [
  ["What did people build?", "One team made BiCara. It turns signs into speech."],
  ["How many people built something?", event.builders + " builders made " + event.projects + " projects."],
  ["How much time did they have?", "They had " + event.buildHours + " hours, from kit to demo."],
];

type Press = Point & { pointer: number; id: Part; undo: boolean };

export default function Assembly({ active, reduced }: { active: boolean; reduced: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const press = useRef<Press | null>(null);
  const [bounds, setBounds] = useState({ width: 0, height: 0 });
  const [step, setStep] = useState(0);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [pulse, setPulse] = useState<Point | null>(null);
  const [ready, setReady] = useState(false);
  const [turn, setTurn] = useState(-1);
  const [phase, setPhase] = useState(-1);
  const [question, answer] = dialogue[Math.max(0, turn) % dialogue.length];
  const complete = step === steps.length;
  const frame = layout(bounds.width, bounds.height, step, drag);
  const { poses, buttons, socket, scale, base, y } = frame;
  const current = steps[step];
  const wrong = drag && !drag.undo && drag.id !== current?.part;
  const held = drag && buttons.find((b) => b.id === drag.id);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      press.current = null;
      setDrag(null);
      setBounds({ width, height });
    });
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (turn < 0) return;
    const timers = [650, 1650, 2900, 5400].map((ms, i) => setTimeout(() => setPhase(i + 1), ms));
    return () => timers.forEach(clearTimeout);
  }, [turn]);

  function change(direction: 1 | -1, keyboard = false) {
    const next = step + direction;
    if (next < 0 || next > steps.length) return;
    if (direction === 1 && socket) {
      setPulse({ x: socket.x + stage.current!.offsetLeft, y: socket.y + stage.current!.offsetTop });
    }
    setStep(next);
    setPhase(-1);
    setTurn(-1);
    if (keyboard) requestAnimationFrame(() => {
      stage.current?.querySelector<HTMLButtonElement>('[data-next="true"], .device-key')?.focus({ preventScroll: true });
    });
  }

  function cancel() {
    press.current = null;
    setDrag(null);
  }

  function track(e: PointerEvent<HTMLButtonElement>, release = false) {
    const start = press.current;
    if (!start || start.pointer !== e.pointerId) return;
    const x = e.clientX - start.x, y = e.clientY - start.y;
    const moving: Drag = { id: start.id, x, y, undo: start.undo };
    const travelled = Math.hypot(x, y) > 6;
    if (!release) {
      if (travelled || drag) setDrag(moving);
      return;
    }
    const drop = layout(bounds.width, bounds.height, step, moving);
    if (travelled && drop.valid) change(start.undo ? -1 : 1);
    // While the screen and core move together, pulling away from the base unplugs the screen.
    else if (step === 3 && start.id === "host_coreboard" && x > scale * 0.5) change(-1);
    cancel();
  }

  return (
    <>
      <SignalField {...{ active, reduced, phase, complete, pulse }} />
      <div className="assembly" ref={stage} data-ready={ready} data-complete={complete}
        data-stacked={bounds.width < 560} data-stage={step} data-active={active}
        style={{ "--size": scale + "px", "--cx": base + "px", "--cy": y + "px" } as CSSProperties}>
        {bounds.width > 0 && (
          <>
            <div className="hardware" aria-hidden="true">
              <PartsCanvas bounds={bounds} poses={poses} step={step} active={active} reduced={reduced} phase={phase} ready={setReady} />
            </div>
            {!ready && <div className="previews" aria-hidden="true">
              {buttons.map(({ id, visible }) => {
                if (!visible) return null;
                const p = poses[id];
                const [dx, dy, width, layer] = preview[id];
                return <Image key={id} unoptimized src={"/models/preview/" + id + ".webp"}
                  width={360} height={360} alt="" draggable={false} loading="eager"
                  style={{
                    left: p.x + (p.loose ? 0 : dx * p.size),
                    top: p.y + (p.loose ? 0 : dy * p.size),
                    width: p.loose ? p.size : width * p.size,
                    rotate: -p.roll + "rad", zIndex: p.depth + layer,
                  }} />;
              })}
            </div>}
            {buttons.map(({ id, x, y, w, h, enabled, ready: next, remove, visible }) => {
              if (!visible) return null;
              const held = drag?.id === id;
              return (
                <button key={id} type="button" className="piece" data-part={id}
                  data-next={next} data-held={held} data-removable={remove}
                  data-loose={poses[id].loose} disabled={!enabled} tabIndex={next || remove ? 0 : -1}
                  style={{ left: x, top: y, width: w, height: h,
                    translate: held && drag ? drag.x + "px " + drag.y + "px" : undefined }}
                  aria-label={next ? current.hint + ". Press Enter to connect." :
                    remove ? "Remove " + parts[id] : parts[id]}
                  onKeyDown={(e) => {
                    if (e.repeat || press.current) return;
                    if (e.key === "Backspace" && step) { e.preventDefault(); change(-1, true); }
                    if ((e.key === "Enter" || e.key === " ") && (remove || next)) {
                      e.preventDefault();
                      change(remove ? -1 : 1, true);
                    }
                  }}
                  onPointerDown={(e) => {
                    if (press.current || !e.isPrimary || e.button !== 0) return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    press.current = { id, pointer: e.pointerId, x: e.clientX, y: e.clientY, undo: remove };
                  }}
                  onPointerMove={(e) => track(e)}
                  onPointerUp={(e) => track(e, true)}
                  onPointerCancel={cancel}
                  onLostPointerCapture={cancel}
                />
              );
            })}
            {socket && (
              <svg className="connector-guide" aria-hidden="true" data-matched={frame.valid} data-wrong={!!wrong}>
                {drag && held && !drag.undo && !wrong && (
                  <path d={`M ${held.x + drag.x} ${held.y + drag.y} Q ${socket.x} ${held.y + drag.y} ${socket.x} ${socket.y}`} />
                )}
                <circle cx={socket.x} cy={socket.y} r={drag ? 10 : 6} />
                <circle cx={socket.x} cy={socket.y} r={2} />
              </svg>
            )}
          </>
        )}
        {complete ? (
          <>
            <button type="button" className="device-key" aria-label="Press the orange key for a simulated conversation"
              onClick={() => { setPhase(0); setTurn((t) => t + 1); }}
              onKeyDown={(e) => { if (e.key === "Backspace") { e.preventDefault(); change(-1, true); } }} />
            <div className="screen" aria-hidden="true">
              {phase === 0 || phase === 3 ? <span className="wave"><i /><i /><i /><i /><i /><i /><i /></span> : "•‿•"}
            </div>
            <div className="transcript">
              <strong>Simulated conversation</strong>
              <div aria-live="polite" key={turn}>
                {turn < 0 ? "Press the orange key to try it." : phase === 0 ? "Listening…" : (
                  <>
                    <div className="utterance">You · {question}</div>
                    {phase === 2 && <div className="signal">Mic → ESP32 → Agora → Speaker</div>}
                    {phase >= 3 && <div className="utterance">Device · {answer}</div>}
                  </>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="hint" role="status">
            {drag?.undo ? "Pull away to disconnect" : wrong ? parts[current.part] + " goes next" : current.hint}
          </div>
        )}
        <span className="visually-hidden" role="status">
          {complete ? "Device ready. Press the orange key." : "Use Enter to fit the next part or Backspace to undo."}
        </span>
      </div>
    </>
  );
}

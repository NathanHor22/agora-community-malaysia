"use client";

import { useEffect, useRef } from "react";
import type { Point } from "./assemblyLayout";

type Props = {
  active: boolean;
  reduced: boolean;
  phase: number;
  complete: boolean;
  pulse: Point | null;
};

export default function SignalField({ active, reduced, phase, complete, pulse }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const ripple = useRef({ x: 0, y: 0, start: -2000 });
  useEffect(() => {
    if (pulse) ripple.current = { ...pulse, start: performance.now() };
  }, [pulse]);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d");
    if (!ctx || !active || reduced) return;
    const desk = el.parentElement!;
    let frame = 0, width = 0, height = 0;
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(1.5, window.devicePixelRatio);
      width = el.clientWidth;
      height = el.clientHeight;
      el.width = Math.round(width * ratio);
      el.height = Math.round(height * ratio);
      ctx.scale(ratio, ratio);
    });
    resize.observe(el);
    const pointer = { x: -500, y: 0 };
    const move = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
    };
    const leave = () => { pointer.x = -500; };
    desk.addEventListener("pointermove", move);
    desk.addEventListener("pointerleave", leave);
    let last = -100;
    function draw(now: number) {
      frame = requestAnimationFrame(draw);
      if (now - last < 30 || !ctx) return;
      last = now;
      const t = now / 1000;
      const scroll = Math.max(0, Math.min(1, window.scrollY / (height || 1)));
      const speaking = phase === 0 || phase === 3;
      const centre = height * (0.61 + 0.32 * scroll);
      const focus = (complete && width > 880 ? 0.36 : 0.5) * width;
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = "#008cbd";
      ctx.lineWidth = 1.2;
      for (let i = -4; i <= 4; i++) {
        ctx.globalAlpha = (speaking ? 0.115 : 0.062) - Math.abs(i) * 0.006;
        ctx.beginPath();
        for (let x = 0; x <= width + 6; x += 6) {
          const u = (x - focus) / width;
          const taper = complete ? Math.min(1, Math.abs(u) * 5) : 1;
          const rhythm = speaking ? 45 * Math.sin(u * 52 - t * 6) * Math.exp(-12 * u * u) : 0;
          const bend = Math.exp(-(((x - pointer.x) / 130) ** 2)) * Math.tanh((pointer.y - centre) / 130);
          const wave = Math.sin(u * 11 + t * 0.47 + i * 0.31) * 0.6 + Math.sin(u * 17 - t * 0.36) * 0.4;
          const y = centre + (wave * (45 + i * 5) + i * 7) * taper * (1 + scroll) + bend * 36 + rhythm;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      const ring = ripple.current;
      const age = (now - ring.start) / 850;
      if (age >= 0 && age < 1) {
        ctx.globalAlpha = (1 - age) * 0.42;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, 12 + 195 * (1 - (1 - age) ** 2), 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    draw(performance.now());
    return () => {
      resize.disconnect();
      desk.removeEventListener("pointermove", move);
      desk.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, width, height);
    };
  }, [active, reduced, phase, complete]);

  return <canvas ref={canvas} className="signals" aria-hidden="true" />;
}

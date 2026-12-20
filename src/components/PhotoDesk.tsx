"use client";

import Assembly from "./Assembly";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent } from "react";
import type { DeskPhoto } from "@/content/community";

function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function Photo({ item, index, z, onFront, phone, reduced }: {
  item: DeskPhoto;
  index: number;
  z: number;
  onFront: () => void;
  phone: boolean;
  reduced: boolean;
}) {
  const p = phone && item.m ? item.m : item;
  const [pose, setPose] = useState({ x: 0, y: 0, tilt: 0, held: false });
  const drag = useRef<{
    id: number; x: number; y: number; startX: number; startY: number;
    lastX: number; lastY: number; time: number; vx: number; vy: number; moved: boolean;
  } | null>(null);

  // Leave a corner within reach, even after a fling or a resize.
  function move(el: HTMLElement, x: number, y: number, tilt = 0, held = false) {
    const desk = el.offsetParent as HTMLElement;
    const margin = Math.min(60, el.offsetHeight / 2);
    setPose({
      x: clamp(x, margin - el.offsetWidth - el.offsetLeft, desk.clientWidth - margin - el.offsetLeft),
      y: clamp(y, margin + (phone ? 80 : 60) - el.offsetHeight - el.offsetTop, desk.clientHeight - margin - el.offsetTop),
      tilt, held,
    });
  }

  function release(e: PointerEvent<HTMLElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved) return;
    const glide = !reduced && e.type === "pointerup" && e.timeStamp - d.time < 75 ? 68 : 0;
    move(e.currentTarget, d.x + d.lastX - d.startX + d.vx * glide, d.y + d.lastY - d.startY + d.vy * glide);
  }

  return (
    <div
      className="desk-item desk-photo"
      data-phone={item.m ? "show" : "hide"}
      data-moved={z > 2}
      data-dragging={pose.held}
      tabIndex={0}
      role="group"
      aria-label={item.alt + ". Move this print with the arrow keys."}
      style={{
        left: p.x + "%", top: p.y + "%", width: p.w + "%", zIndex: z,
        "--angle": (pose.held && !reduced ? pose.tilt : item.r) + "deg",
        "--delay": index * 32 + "ms",
        "--pile-x": (50 - p.x - p.w / 2) + "vw", "--pile-y": (40 - p.y) + "svh",
        translate: pose.x + "px " + pose.y + "px",
      } as CSSProperties}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0 || drag.current) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = {
          id: e.pointerId, x: pose.x, y: pose.y, startX: e.clientX, startY: e.clientY,
          lastX: e.clientX, lastY: e.clientY, time: e.timeStamp, vx: 0, vy: 0, moved: false,
        };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        const dx = e.clientX - d.startX, dy = e.clientY - d.startY;
        if (!d.moved) {
          if (Math.hypot(dx, dy) < 6) return;
          d.moved = true;
          onFront();
        }
        const dt = Math.max(8, e.timeStamp - d.time);
        d.vx = 0.45 * d.vx + 0.55 * clamp((e.clientX - d.lastX) / dt, -1.4, 1.4);
        d.vy = 0.45 * d.vy + 0.55 * clamp((e.clientY - d.lastY) / dt, -1.4, 1.4);
        d.lastX = e.clientX;
        d.lastY = e.clientY;
        d.time = e.timeStamp;
        move(e.currentTarget, d.x + dx, d.y + dy, d.vx * 4, true);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onKeyDown={(e) => {
        const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (!delta) return;
        e.preventDefault();
        onFront();
        move(e.currentTarget, pose.x + delta[0] * 20, pose.y + delta[1] * 20);
      }}
    >
      <Image src={"/photos/" + item.id + ".jpg"} alt="" width={1616} height={1080} draggable={false}
        preload={index < 2} sizes="(max-width: 760px) 44vw, 24vw" />
    </div>
  );
}

export default function PhotoDesk({ items }: { items: DeskPhoto[] }) {
  const phone = useMedia("(max-width: 760px)");
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const [order, setOrder] = useState<string[]>([]);
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(true);
  useEffect(() => {
    const el = section.current!;
    let visible = true;
    const sync = () => setActive(visible && !document.hidden);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <section ref={section} className="desk" aria-labelledby="desk-title">
      <div className="desk-head">
        <p className="desk-kicker">Agora Community Malaysia</p>
        <h1 id="desk-title"><span>We build things</span> <span>that talk back.</span></h1>
        <a className="btn btn-primary" href="#about">Meet the community</a>
      </div>
      {items.map((item, index) => (
        <Photo key={item.id} item={item} index={index} phone={phone} reduced={reduced}
          z={3 + order.indexOf(item.id)}
          onFront={() => setOrder((prev) => [...prev.filter((key) => key !== item.id), item.id])} />
      ))}
      <Assembly reduced={reduced} active={active} />
      <div className="community-mark">
        <Image src="/brand/agora-logo-rgb-blue.svg" alt="Agora" width={154} height={53} />
        <span><b>Agora Community Malaysia</b>Part of the Agora Ambassador Program</span>
      </div>
    </section>
  );
}

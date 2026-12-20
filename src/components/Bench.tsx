"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { projects } from "@/content/event";
import { storyFor, voiceRoute } from "@/content/parts";
import type { CalloutEls } from "./KitScene";
import type { Manifest, ManifestComponent } from "./types";

const KitScene = dynamic(() => import("./KitScene"), { ssr: false });

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "_");

type View = { part: string | null; step: number | null };

function readHash(): View {
  if (typeof window === "undefined") return { part: null, step: null };
  const p = new URLSearchParams(window.location.hash.slice(1));
  const step = p.get("voice");
  if (step !== null) {
    const index = Number(step) - 1;
    return { part: null, step: Number.isInteger(index) && index >= 0 && index < voiceRoute.length ? index : null };
  }
  return { part: p.get("part"), step: null };
}

function hashFor(v: View) {
  if (v.step !== null) return `#voice=${v.step + 1}`;
  if (v.part) return `#part=${v.part}`;
  return "#kit";
}

function subscribeMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export default function Bench({ manifests }: { manifests: Manifest[] }) {
  const [view, setView] = useState<View>({ part: null, step: null });
  const [apart, setApart] = useState(true);
  const [hovered, setHovered] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const callouts = useRef<Map<string, CalloutEls>>(new Map());
  const setEl = (key: string, part: keyof CalloutEls) => (node: Element | null) => {
    if (!node) return;
    const cur = callouts.current.get(key) ?? ({} as CalloutEls);
    callouts.current.set(key, { ...cur, [part]: node });
  };
  const reducedMotion = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

  const groups = useMemo(
    () => manifests.flatMap((m) => m.groups.map((g) => ({ ...g, key: norm(g.name), part: m.part }))),
    [manifests],
  );
  const components = useMemo(
    () => groups.flatMap((g) => (g.components ?? []).map((c) => ({ ...c, group: g.key }))),
    [groups],
  );

  // Each route step points at the real component it describes.
  const routeTargets = useMemo(
    () =>
      voiceRoute.map((s) => {
        for (const m of s.match) {
          const q = m.toLowerCase();
          const hit = components.find((c) =>
            [c.partNumber, c.label, c.name].some((v) => v?.toLowerCase().includes(q)),
          );
          if (hit) return hit;
        }
        return null;
      }),
    [components],
  );

  const [expanded, setExpanded] = useState(false);
  const reveal = useCallback(() => {
    if (sectionRef.current) sectionRef.current.scrollIntoView({ block: "start" });
    else setExpanded(true);
  }, []);

  // Wait for React to mount the conditional stage before targeting a deep link.
  useEffect(() => {
    if (expanded) sectionRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [expanded]);

  useEffect(() => {
    const arrive = () => {
      const v = readHash();
      if (!groups.some((g) => g.key === v.part)) v.part = null;
      setView(v);
      if (/^#(kit$|part=|voice=)/.test(location.hash)) reveal();
    };
    arrive();
    window.addEventListener("hashchange", arrive);
    return () => window.removeEventListener("hashchange", arrive);
  }, [groups, reveal]);

  const go = useCallback((next: View, replace = false) => {
    const url = window.location.pathname + hashFor(next);
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
    setView(next);
  }, []);

  const select = useCallback(
    (part: string | null) => {
      if (view.step !== null) return;
      if (part === view.part) return;
      go({ part, step: null });
    },
    [go, view.part, view.step],
  );

  const selected = groups.find((g) => g.key === view.part) ?? null;
  const story = selected ? storyFor(selected.key) : undefined;
  const step = view.step !== null ? voiceRoute[Math.min(view.step, voiceRoute.length - 1)] : null;
  const stepTarget = view.step !== null ? routeTargets[Math.min(view.step, voiceRoute.length - 1)] : null;
  const has3d = manifests.length > 0;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && (view.part || view.step !== null)) go({ part: null, step: null });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, view.part, view.step]);

  const projectLinks = (names: string[]) =>
    names.map((n) => projects.find((p) => p.name === n)).filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <>
      <div className="home-section split feature kit-preview">
        <Image
          src="/photos/DSC09868.jpg"
          alt="Hands opening an orange kit box with a device, cable and welcome card"
          width={1616}
          height={1080}
          sizes="(max-width: 900px) 100vw, 45vw"
        />
        <div>
          <p className="kicker">ESP-Mosaico</p>
          <h3 className="display">The kits we built with</h3>
          <div className="actions">
            <button
              className="btn btn-primary"
              aria-controls="kit"
              aria-expanded={expanded}
              onClick={() => {
                go({ part: null, step: null });
                reveal();
              }}
            >
              Explore the kit
            </button>
            <button
              className="btn"
              onClick={() => {
                go({ part: null, step: 0 });
                reveal();
              }}
            >
              Follow a voice
            </button>
          </div>
        </div>
      </div>
      {expanded && (
        <section ref={sectionRef} id="kit" className="bench" aria-label="The ESP-Mosaico, taken apart">
          <div className="stage">
            {has3d ? (
              <KitScene
                manifests={manifests}
                explode={step ? 1 : apart ? 1 : 0}
                selected={step ? (stepTarget?.group ?? null) : view.part}
                focusObject={step ? (stepTarget?.name ?? null) : null}
                cloud={Boolean(step?.cloud)}
                reducedMotion={reducedMotion}
                onSelect={select}
                onHover={setHovered}
                showCallouts={!step}
                callouts={callouts}
              />
            ) : (
              <Image
                className="stage-still"
                src="/photos/DSC09874.jpg"
                alt="An ESP-Mosaico held in two hands, with its camera module attached on the left"
                fill
                priority
                sizes="100vw"
              />
            )}
            {has3d && (
              <div className="callouts" data-hidden={Boolean(step)}>
                <svg aria-hidden="true">
                  {groups.map((g) => (
                    <g key={g.key} data-on={hovered === g.key || view.part === g.key}>
                      <path ref={setEl(g.key, "path")} />
                      <circle ref={setEl(g.key, "dot")} />
                    </g>
                  ))}
                </svg>
                {groups.map((g) => (
                  <button
                    key={g.key}
                    ref={setEl(g.key, "button")}
                    className="callout"
                    aria-current={view.part === g.key}
                    data-on={hovered === g.key}
                    onClick={() => select(view.part === g.key ? null : g.key)}
                    onPointerEnter={() => setHovered(g.key)}
                    onPointerLeave={() => setHovered(null)}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <header className="intro" data-quiet={Boolean(selected || step)}>
            <p className="kicker">The hardware</p>
            <h2>ESP-Mosaico, taken apart.</h2>
            <p>
              The board every team built on. Drag to turn it, pick a part to see what it does and who used it, or
              follow one sentence from the microphone to Agora and back.
            </p>
            <div className="intro-actions">
              <button className="btn btn-primary" onClick={() => go({ part: null, step: 0 })}>
                Follow a voice
              </button>
              {has3d && (
                <button className="btn" aria-pressed={!apart} onClick={() => setApart((a) => !a)}>
                  {apart ? "Put it together" : "Take it apart"}
                </button>
              )}
            </div>
          </header>

          {selected && !step && (
            <aside className="panel" aria-live="polite">
              <button className="btn btn-small panel-close" onClick={() => go({ part: null, step: null })}>
                Back to the bench
              </button>
              <p className="panel-kicker">{selected.label}</p>
              <h2>{story?.title ?? selected.label}</h2>
              {story && <p>{story.body}</p>}
              {story?.photo && (
                <figure className="panel-photo">
                  <Image
                    src={`/photos/${story.photo}.jpg`}
                    alt={story.photoAlt ?? ""}
                    width={1616}
                    height={1080}
                    sizes="(max-width: 800px) 100vw, 420px"
                  />
                </figure>
              )}
              {story?.projects && (
                <>
                  <h3>Projects that put it to work</h3>
                  <ul className="project-list">
                    {projectLinks(story.projects).map((p) => (
                      <li key={p.name}>
                        <Link href={`/event#${norm(p.name)}`}>
                          <strong>{p.name}</strong>
                          <span>{p.line}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {selected.components && selected.components.length > 0 && (
                <>
                  <h3>What is on it</h3>
                  <ul className="component-list">
                    {selected.components.map((c: ManifestComponent) => (
                      <li key={c.name}>
                        <strong>{c.label}</strong>
                        {c.partNumber && <code>{c.partNumber}</code>}
                        {c.role && <span>{c.role}</span>}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </aside>
          )}

          {step && view.step !== null && (
            <aside className="route" aria-live="polite">
              <p className="panel-kicker">
                Step {view.step + 1} of {voiceRoute.length}
                {stepTarget?.partNumber ? ` \u00b7 ${stepTarget.partNumber}` : ""}
              </p>
              <h2>{step.title}</h2>
              <p>{step.body}</p>
              {step.cloud && (
                <ol className="cloud-steps">
                  <li>Speech to text</li>
                  <li>Language model</li>
                  <li>Text to speech</li>
                </ol>
              )}
              <div className="route-actions">
                <button
                  className="btn"
                  disabled={view.step === 0}
                  onClick={() => go({ part: null, step: view.step! - 1 }, true)}
                >
                  Back
                </button>
                {view.step < voiceRoute.length - 1 ? (
                  <button
                    className="btn btn-primary"
                    onClick={() => go({ part: null, step: view.step! + 1 }, true)}
                  >
                    Next
                  </button>
                ) : (
                  <Link className="btn btn-primary" href="/event">
                    Meet the people who built with it
                  </Link>
                )}
                <button className="btn" onClick={() => go({ part: null, step: null })}>
                  Leave the route
                </button>
              </div>
            </aside>
          )}
        </section>
      )}
    </>
  );
}

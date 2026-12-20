"use client";

import { useEffect, useRef } from "react";

const preference = "(prefers-reduced-motion: reduce)";

export function Reveal({ children }: { children: string }) {
  const words = children.split(" ");
  return words.map((word, i) => (
    <span className="word" key={i} style={{ transitionDelay: Math.floor(i / 2) * 95 + "ms" }}>
      {word}{i < words.length - 1 ? " " : ""}
    </span>
  ));
}

export function Reel({ name }: { name: "community" | "building" | "demos" }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current!;
    const motion = matchMedia(preference);
    const container = video.parentElement!;
    const format = video.canPlayType('video/mp4; codecs="avc1.64001f"') ? "mp4" : "webm";
    let visible = false;
    function sync() {
      if (motion.matches) {
        video.removeAttribute("src");
        video.load();
      } else if (container.hasAttribute("data-hold")) {
        video.pause();
        if (video.currentTime > 0) video.currentTime = 0;
      } else if (visible && !document.hidden) {
        if (!video.hasAttribute("src")) video.src = `/video/${name}.${format}`;
        void video.play().catch(() => {
          /* Keep the poster if autoplay is blocked. */
        });
      } else video.pause();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.2;
      sync();
    }, { threshold: [0, 0.2] });
    observer.observe(video);
    const hold = new MutationObserver(sync);
    hold.observe(container, { attributes: true, attributeFilter: ["data-hold"] });
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      hold.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, [name]);
  return (
    <video
      ref={ref}
      poster={`/video/${name}.jpg`}
      muted
      playsInline
      loop
      preload="none"
      aria-hidden="true"
    />
  );
}

// The first frame of C0234 is centred on the same orange lens as the completed model.
// Keep native scroll and the ordinary flow of the page when the build is skipped.
function followScroll() {
  const arrival = document.querySelector<HTMLElement>(".arrival")!;
  const stage = arrival.querySelector<HTMLElement>(".assembly")!;
  const desk = arrival.querySelector<HTMLElement>(".desk")!;
  const film = arrival.querySelector<HTMLElement>(".film")!;
  const reduced = matchMedia(preference);
  const clamp = (n: number) => Math.max(0, Math.min(1, n));
  let frame = 0;
  function paint() {
    frame = 0;
    if (reduced.matches || stage.dataset.complete !== "true" || !stage.offsetWidth) {
      arrival.removeAttribute("data-joined");
      film.removeAttribute("data-hold");
      return;
    }
    arrival.dataset.joined = "true";
    const bottom = arrival.getBoundingClientRect().top + desk.offsetHeight;
    const height = window.innerHeight;
    const t = clamp((height - bottom) / (height * 0.74));
    const centreX = stage.offsetLeft + parseFloat(stage.style.getPropertyValue("--cx"));
    const centreY = Math.min(0, height - desk.offsetHeight) + stage.offsetTop + parseFloat(stage.style.getPropertyValue("--cy"));
    const position = clamp(t / 0.32);
    const reveal = clamp((t - 0.29) / 0.16);
    const filmWidth = Math.max(arrival.clientWidth, film.offsetHeight * 16 / 9);
    const modelSize = parseFloat(stage.style.getPropertyValue("--size"));
    // Keep both modules in frame on a tall screen as the first shot expands.
    const crop = filmWidth - arrival.clientWidth;
    const cropAnchor = arrival.clientWidth < 760 ? 0.62 : 0.58;
    const dx = (arrival.clientWidth / 2 + filmWidth * 0.064 - crop * (cropAnchor - 0.5) - centreX) * position;
    const dy = (centreY - film.offsetHeight / 2) * clamp(bottom / (height * 0.66)) - Math.max(0, bottom);
    const zoom = 1 + position * (filmWidth * 0.096 / modelSize - 1);
    film.toggleAttribute("data-hold", t < 0.5);
    arrival.style.setProperty("--shift", dx + "px");
    arrival.style.setProperty("--zoom", String(zoom));
    arrival.style.setProperty("--lift", dy + "px");
    const inset = 0.38 * (1 - t) ** 2;
    const insetX = Math.max(0, Math.min(arrival.clientWidth * inset, (arrival.clientWidth - filmWidth * 0.25) / 2));
    arrival.style.setProperty("--crop", inset * 100 + "% " + insetX + "px");
    arrival.style.setProperty("--anchor", cropAnchor * 100 + "%");
    arrival.style.setProperty("--fade", String(reveal));
    arrival.style.setProperty("--title", String(clamp((t - 0.79) / 0.16)));
    arrival.style.setProperty("--cut", String(clamp(t * 6)));
    arrival.style.setProperty("--desk-visibility", reveal === 1 ? "hidden" : "visible");
    arrival.style.setProperty("--tilt", (-14 * position) + "deg");
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  const state = new MutationObserver(request);
  state.observe(stage, { attributes: true, attributeFilter: ["data-complete", "style"] });
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  reduced.addEventListener("change", request);
  paint();
  return () => {
    state.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", request);
    window.removeEventListener("resize", request);
    reduced.removeEventListener("change", request);
  };
}

export function Motion() {
  useEffect(followScroll, []);
  useEffect(() => {
    const motion = matchMedia(preference);
    if (motion.matches) return;
    const elements = document.querySelectorAll<HTMLElement>(
      ".display,.section-sub,.does li,.winners li,.roster li,.home-section .lede",
    );
    const facts = document.querySelector<HTMLElement>("#hackathon .facts")!;
    const numbers = Array.from(facts.querySelectorAll<HTMLElement>("[aria-hidden]"), (visual) => ({
      visual,
      value: visual.textContent,
    }));
    let frame = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.intersectionRatio < 0.35) continue;
          observer.unobserve(entry.target);
          if (entry.target !== facts) {
            entry.target.classList.remove("waiting");
            continue;
          }
          const start = performance.now();
          function tick(now: number) {
            const t = motion.matches ? 1 : Math.max(0, Math.min(1, (now - start) / 1100));
            for (const { visual, value } of numbers)
              visual.textContent = (Number(value) * (1 - (1 - t) ** 3)).toFixed(value.includes(".") ? 1 : 0);
            if (t < 1) frame = requestAnimationFrame(tick);
          }
          frame = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.35 },
    );
    elements.forEach((el) => {
      el.classList.add("waiting");
      observer.observe(el);
    });
    observer.observe(facts);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      elements.forEach((el) => el.classList.remove("waiting"));
      numbers.forEach(({ visual, value }) => {
        visual.textContent = value;
      });
    };
  }, []);
  return null;
}

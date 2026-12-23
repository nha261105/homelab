/* Living thumbnails: a small stage that shows a real lesson. It rests on the lesson's answer step and plays
   the steps while pointed at. Used by the home page, track pages and the "next lesson" card.

   <a data-preview="swe/caching/cache-aside"><svg></svg><span data-preview-cap></span></a>
   Inside a [data-preview-card], hovering a [data-lesson-key] row shows that lesson instead. */
import { createScene, shapes, prefersReducedMotion } from "./scene-engine.js";
import type { Lang, LessonModule, SceneMap } from "./types";

const lessons = import.meta.glob<LessonModule>("../lessons/*/*/*.ts");
type Demo = Pick<LessonModule, "setup"> & { steps: { title: string; scene: SceneMap; fit: string[] | "all" }[]; rest: number; options?: LessonModule["lesson"]["sceneOptions"] };

/** Papers has no lessons yet: its card shows a paper being read into notes. */
const PAPER: Demo = {
  rest: 2,
  steps: [
    { title: "", fit: "all", scene: {} },
    { title: "", fit: "all", scene: { pdf: { cls: "is-active" }, a: { p: 1, from: { p: 0 }, delay: 200 }, idea: { cls: "is-active", delay: 520 } } },
    { title: "", fit: "all", scene: { pdf: { cls: "is-active" }, a: { p: 1 }, idea: { cls: "is-active" }, b: { p: 1, from: { p: 0 }, delay: 200, cls: "v-eq" }, note: { cls: "is-good", delay: 560, fx: "hop" } } },
  ],
  setup(scene, s) {
    scene.add("pdf", { shape: s.doc({ title: "PAPER", label: "abstract" }), x: -3.7, shadow: true });
    scene.add("idea", { shape: s.entity({ icon: "brain", title: "KEY IDEA", label: "attention" }), x: 0, shadow: true });
    scene.add("note", { shape: s.doc({ title: "NOTE", label: "my take" }), x: 3.7, shadow: true });
    scene.link("a", { from: "pdf", to: "idea", anchor: "center", arrow: true, bend: 0.1 });
    scene.link("b", { from: "idea", to: "note", anchor: "center", arrow: true, bend: 0.1 });
  },
};

async function loadDemo(key: string, lang: Lang): Promise<Demo | null> {
  if (key === "@paper") return PAPER;
  const load = lessons[`../lessons/${key}.ts`];
  if (!load) return null;
  const { lesson: L, setup } = await load();
  const answer = L.steps.findIndex((s) => s.kind === "answer");
  return { setup, options: L.sceneOptions, rest: answer < 0 ? L.steps.length - 1 : answer, steps: L.steps.map((s) => ({ title: s.title[lang], scene: s.scene, fit: s.fit })) };
}

export interface Preview {
  /** Show another lesson; keeps playing if it was playing. */
  show(key: string): Promise<void>;
  play(opts?: { loop?: boolean }): void;
  /** Back to the resting picture. */
  rest(): void;
  /** Freeze on the current step. */
  pause(): void;
}
interface Options { signal: AbortSignal; pad?: number; interval?: number; onStep?: (title: string, index: number, count: number) => void; onEnd?: () => void }

export function createPreview(host: HTMLElement, { signal, pad = 22, interval = 1500, onStep, onEnd }: Options): Preview {
  const svg = host.querySelector<SVGSVGElement>(":scope > svg")!;
  const cap = host.querySelector<HTMLElement>("[data-preview-cap]");
  const lang = document.documentElement.lang as Lang;
  let demo: Demo | null = null, scene: ReturnType<typeof createScene> | null = null;
  let key = "", at = 0, timer = 0, playing = false, loop = true;

  function paint(i: number, animate: boolean) {
    if (!demo || !scene) return;
    at = i;
    scene.state(demo.steps[i].scene, { animate, fit: demo.steps[i].fit });
    if (cap) cap.textContent = demo.steps[i].title;
    host.style.setProperty("--pv-at", String((i + 1) / demo.steps.length));
    onStep?.(demo.steps[i].title, i, demo.steps.length);
  }
  function tick() {
    if (!demo) return;
    if (at < demo.steps.length - 1) paint(at + 1, true);
    else if (onEnd) { onEnd(); return; }
    else if (loop) paint(0, true);
    else { api.rest(); return; }
    timer = window.setTimeout(tick, interval);
  }
  const start = () => { clearTimeout(timer); timer = window.setTimeout(tick, interval); };

  const api: Preview = {
    async show(next) {
      if (next === key) return;
      key = next;
      const loaded = await loadDemo(next, lang);
      if (signal.aborted || key !== next || !loaded) return;
      clearTimeout(timer);
      scene?.destroy();
      svg.replaceChildren();
      demo = loaded;
      scene = createScene(svg, { unit: 62, origin: [0, 0], ...demo.options, pad: Math.max(pad, demo.options?.pad ?? 0) });
      demo.setup(scene, shapes);
      host.dataset.ready = "";
      if (playing) { paint(0, false); start(); } else paint(demo.rest, false);
    },
    play(opts = {}) {
      loop = opts.loop ?? true;
      if (playing || prefersReducedMotion()) return;
      playing = true;
      host.classList.add("playing");
      if (!demo) return; // show() starts it once loaded
      // leaving the resting picture: begin the story; after a pause: go on
      if (at === demo.rest) paint(0, false);
      start();
    },
    rest() {
      api.pause();
      if (demo && at !== demo.rest) paint(demo.rest, false);
    },
    pause() {
      playing = false;
      clearTimeout(timer);
      host.classList.remove("playing");
    },
  };
  signal.addEventListener("abort", () => { clearTimeout(timer); scene?.destroy(); }, { once: true });
  return api;
}

/** Wire every [data-preview] on the page: load when near the screen, play on hover (mouse) or when centred (touch). */
export function initPreviews(signal: AbortSignal, root: ParentNode = document) {
  const hosts = [...root.querySelectorAll<HTMLElement>("[data-preview]")];
  if (!hosts.length) return;
  const map = new Map<Element, Preview>();
  const near = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    near.unobserve(e.target);
    void map.get(e.target)!.show((e.target as HTMLElement).dataset.preview!);
  }), { rootMargin: "300px" });
  const touch = matchMedia("(hover: none)").matches;
  const centred = touch && !prefersReducedMotion()
    ? new IntersectionObserver((entries) => entries.forEach((e) => { const p = map.get(e.target)!; if (e.isIntersecting) p.play({ loop: false }); else p.rest(); }), { rootMargin: "-32% 0px -48% 0px" })
    : null;
  signal.addEventListener("abort", () => { near.disconnect(); centred?.disconnect(); }, { once: true });

  for (const host of hosts) {
    const preview = createPreview(host, { signal });
    map.set(host, preview);
    near.observe(host);
    centred?.observe(host);
    const card = host.closest<HTMLElement>("[data-preview-card]") ?? host;
    let intent = 0;
    const swap = (row: HTMLElement | null) => {
      const key = row?.dataset.lessonKey ?? host.dataset.preview!;
      card.querySelectorAll("li[data-lesson-key]").forEach((li) => li.classList.toggle("shown", li === row));
      if (host instanceof HTMLAnchorElement && row) host.href = row.querySelector("a")!.href;
      void preview.show(key);
    };
    const on = { signal };
    // a short pause before reacting, so crossing the grid does not set every card off
    let aim: HTMLElement | null = null;
    card.addEventListener("pointerover", (e) => {
      if (e.pointerType !== "mouse") return;
      const row = (e.target as Element).closest<HTMLElement>("li[data-lesson-key]");
      const next = row && card.contains(row) ? row : card;
      if (next === aim) return;
      aim = next;
      clearTimeout(intent);
      intent = window.setTimeout(() => { if (next !== card && !next.classList.contains("shown")) swap(next); preview.play(); }, 140);
    }, on);
    card.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { aim = null; clearTimeout(intent); preview.rest(); } }, on);
    card.addEventListener("focusin", (e) => {
      const row = (e.target as Element).closest<HTMLElement>("li[data-lesson-key]");
      if (row && row.matches(":focus-within") && (e.target as Element).matches(":focus-visible")) swap(row);
    }, on);
    // the thumbnail grows into the lesson's stage while the page changes
    card.addEventListener("click", (e) => {
      if (!(e.target as Element).closest("a[href]")) return;
      document.getElementById("stage")?.style.setProperty("view-transition-name", "none"); // names must be unique
      host.style.setProperty("view-transition-name", "stage");
    }, on);
  }
}

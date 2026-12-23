/* Client code for a lesson page. The server renders all text; this file drives the scene
   and updates what changes per step. */
import { createScene, createPlayer, shapes } from "./scene-engine.js";
import { UI } from "./i18n";
import { store } from "./chrome";
import { getProgress, recordStep } from "./progress";
import { paintProgress } from "./shell";
import { initPreviews } from "./preview";
import type { Lang, LessonModule } from "./types";

const lessons = import.meta.glob<LessonModule>("../lessons/*/*/*.ts");
const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector(s) as T;

/** Set up the lesson on the current page (no-op elsewhere). `signal` aborts when the page is swapped out. */
export async function initLesson(signal: AbortSignal) {
  const app = $("#app");
  const key = app.dataset.lesson;
  const load = key && lessons[`../lessons/${key}.ts`];
  if (!key || !load) return;
  const { lesson: L, setup } = await load();
  if (signal.aborted) return;
  const lang = document.documentElement.lang as Lang;
  const t = UI[lang];

  const scene = createScene($("#scene"), { unit: 62, origin: [0, 0], flow: L.track !== "cp", ...L.sceneOptions });
  setup(scene, shapes);
  signal.addEventListener("abort", () => scene.destroy(), { once: true });

  const stepBtns = [...document.querySelectorAll<HTMLButtonElement>("#stepList button")];
  const codeLines = [...document.querySelectorAll<HTMLElement>("#code .ln")];
  const stepList = $("#stepList");
  const stepSelect = $<HTMLSelectElement>("#stepSelect");
  const stepContent = $("#stepContent");
  const stepCard = $("#stepCard");
  const mobile = matchMedia("(max-width: 760px)");
  const viewport = $("#sceneViewport");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const nextLesson = document.querySelector<HTMLAnchorElement>("#lessonFinish a");
  const finish = $<HTMLButtonElement>("#finishLesson");
  const completed = $("#lessonFinished");
  const mobileNext = $<HTMLButtonElement>("#mobileNext");
  let done = getProgress()[key]?.done ?? false;

  function placeExplanation() {
    if (mobile.matches) $("#mobileInstruction").append(stepContent);
    else stepCard.prepend(stepContent);
  }
  mobile.addEventListener("change", placeExplanation, { signal });
  placeExplanation();
  let entered = false;

  /* Phones: a wide scene squeezed into ~340px has unreadable labels. Draw it at a readable size in a
     sideways-scrolling viewport instead, and scroll to what the step highlights. */
  const READABLE = 0.74; // screen px per scene px
  let widest: [number, number] | null = null; // largest view over all steps
  const wide = () => viewport.classList.contains("wide");

  function measureSteps(): [number, number] {
    const size: [number, number] = [0, 0];
    for (const s of L.steps) {
      scene.state(s.scene, { animate: false });
      const v = scene.viewOf(s.fit ?? "all");
      size[0] = Math.max(size[0], v[2]);
      size[1] = Math.max(size[1], v[3]);
    }
    return size;
  }

  function sizeViewport() {
    viewport.classList.remove("wide", "more-l", "more-r");
    if (!mobile.matches) return;
    widest ??= measureSteps();
    const [w, h] = widest;
    if (Math.min(viewport.clientWidth / w, viewport.clientHeight / h) >= 0.6) return;
    viewport.style.setProperty("--scene-w", `${Math.round(w * READABLE)}px`);
    viewport.style.setProperty("--scene-h", `${Math.round(h * READABLE)}px`);
    viewport.classList.add("wide");
  }

  function markEdges() {
    const max = viewport.scrollWidth - viewport.clientWidth;
    viewport.classList.toggle("more-l", wide() && viewport.scrollLeft > 4);
    viewport.classList.toggle("more-r", wide() && viewport.scrollLeft < max - 4);
  }
  viewport.addEventListener("scroll", markEdges, { signal, passive: true });

  /** Scroll to the nodes this step highlights, preferring the ones that just changed. */
  function followStep(i: number, animate: boolean) {
    if (!wide()) return;
    const clsOf = (k: number, id: string) => String((L.steps[k]?.scene[id] as { cls?: string } | undefined)?.cls ?? "");
    const lit = Object.keys(L.steps[i].scene).filter((id) => /is-(active|good|warn|bad)/.test(clsOf(i, id)) && scene.isPlaced(id));
    const changed = lit.filter((id) => clsOf(i, id) !== clsOf(i - 1, id));
    const view = scene.viewOf(L.steps[i].fit ?? "all");
    const W = viewport.scrollWidth, scale = Math.min(W / view[2], viewport.clientHeight / view[3]);
    const ids = changed.length ? changed : lit;
    let focus = scene.viewOf(ids.length ? ids : "all");
    if (ids.length > 1 && focus[2] * scale > viewport.clientWidth) {
      // too far apart to show together: go to the one that lands last, where the step concludes
      const delay = (id: string) => (L.steps[i].scene[id] as { delay?: number }).delay ?? 0;
      focus = scene.viewOf([ids.reduce((a, b) => (delay(b) > delay(a) ? b : a))]);
    }
    const x = (focus[0] + focus[2] / 2 - view[0]) * scale + (W - view[2] * scale) / 2;
    viewport.scrollTo({ left: x - viewport.clientWidth / 2, behavior: animate && !reducedMotion.matches ? "smooth" : "instant" });
    markEdges();
  }
  sizeViewport();

  const entrance = (map: Record<string, Record<string, unknown>>) => {
    const m = { ...map };
    if (!L.entrance) {
      // no order given: whatever this step shows rises in from left to right
      const shown = [...scene.nodes.values()]
        .filter((n) => scene.isPlaced(n.id) && Number(m[n.id]?.o ?? n.base.o) >= 0.5 && !m[n.id]?.from && !m[n.id]?.delay)
        .sort((a, b) => a.base.x - b.base.x || a.base.y - b.base.y);
      shown.forEach((n, k) => { m[n.id] = { ...(m[n.id] || {}), from: { z: Number(m[n.id]?.z ?? n.base.z) + 0.45, o: 0 }, delay: Math.min(k * 45, 420), dur: 460, ease: "out" }; });
    }
    (L.entrance ?? []).forEach((id, k) => { m[id] = { ...(m[id] || {}), from: { z: 1.6, o: 0 }, delay: k * 70, dur: 520, ease: "drop", land: true }; });
    return m;
  };

  function paintScene(i: number, animate: boolean) {
    const s = L.steps[i];
    if (!entered) {
      entered = true;
      scene.state({}, { animate: false, fit: s.fit });
      scene.state(entrance(s.scene), { animate: true, fit: s.fit });
    } else scene.state(s.scene, { animate, fit: s.fit });
    followStep(i, animate);
  }

  let shownStep = 0;
  function showStep(i: number, { animate }: { animate: boolean }) {
    const s = L.steps[i];
    const next = L.steps[i + 1];
    paintScene(i, animate);

    $("#scNo").textContent = String(i + 1);
    $("#stepNo").textContent = String(i + 1);
    stepSelect.value = String(i);
    $("#mobileStepLabel").textContent = t.step + " " + (i + 1) + "/" + L.steps.length;
    const kind = $("#scKind");
    kind.className = `kind k-${s.kind}`;
    kind.textContent = t[`k${s.kind}` as keyof typeof t];
    $("#stepTitle").textContent = s.title[lang];
    $("#stepBody").innerHTML = s.body[lang];
    const note = $("#note");
    note.hidden = !s.note;
    if (s.note) $("#noteText").innerHTML = s.note[lang];
    $("#nextText").textContent = next ? `${t.nextLabel}: ${next.title[lang]}` : t.nextLabel;
    // the text slides in from the side the reader is heading to
    const slide = i < shownStep ? -18 : 18;
    shownStep = i;
    if (animate && !reducedMotion.matches) ["#stepTitle", "#stepBody", "#note"].forEach((sel, k) =>
      $(sel).animate([{ opacity: 0, transform: `translateX(${slide}px)` }, { opacity: 1, transform: "none" }], { duration: 300, delay: k * 60, easing: "ease-out", fill: "backwards" }));

    codeLines.forEach((ln, k) => {
      ln.classList.toggle("hl", s.lines.includes(k + 1));
    });

    const vcls: Record<string, string> = { ">": "v-gt", "<": "v-lt", "=": "v-eq" };
    L.watch.forEach((w) => {
      const el = $(`[data-w="${w.key}"]`);
      const v = String(s.watch[w.key] ?? "—");
      const changed = el.textContent !== v;
      el.textContent = v;
      el.className = `stat-v ${w.key === "cmp" ? vcls[v] || "" : ""}`;
      el.closest(".stat")!.classList.toggle("set", v !== "—");
      if (changed && animate && !reducedMotion.matches) { void el.offsetWidth; el.classList.add("flash"); }
    });

    stepBtns.forEach((b, k) => {
      b.className = k < i ? "done" : k === i ? "cur" : "";
      b.toggleAttribute("aria-current", k === i);
    });
    if (stepList.clientWidth) {
      const button = stepBtns[i].getBoundingClientRect(), list = stepList.getBoundingClientRect();
      stepList.scrollTo({
        left: stepList.scrollLeft + button.left - list.left + (button.width - list.width) / 2,
        behavior: animate && !reducedMotion.matches ? "smooth" : "instant",
      });
    }

    recordStep(key!, i + 1, L.steps.length);
    paintProgress();
  }

  const saved = getProgress()[key]?.step;
  if (!location.hash && saved !== undefined && Number.isInteger(saved) && saved > 1) {
    const resume = Math.min(saved, L.steps.length);
    history.replaceState(history.state, "", "#step-" + resume);
  }

  /* autoplay waits as long as the step takes to read: ~18 characters a second, plus the animation */
  const SPEEDS = [1, 1.5, 2];
  const speedBtn = $("#speed"), playBar = $("#playBar");
  let speed = SPEEDS.includes(Number(store.get("homelab:speed"))) ? Number(store.get("homelab:speed")) : 1;
  const readTime = (i: number) => {
    const s = L.steps[i];
    const chars = (s.title[lang] + s.body[lang] + (s.note?.[lang] ?? "")).replace(/<[^>]+>/g, "").length;
    return Math.min(18000, Math.max(3500, 1300 + chars * 55)) / speed;
  };
  const player = createPlayer({ count: L.steps.length, onStep: showStep, keys: false, signal, interval: readTime });
  function showSpeed() { speedBtn.textContent = `${speed}×`; }
  showSpeed();
  let sweep: Animation | null = null;
  player.on((p: { playing: boolean; wait: number }) => {
    sweep?.cancel();
    sweep = p.playing ? playBar.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: p.wait, fill: "forwards" }) : null;
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden && player.playing) player.stop(); }, { signal });

  let lastWidth = innerWidth;
  addEventListener("resize", () => {
    if (innerWidth === lastWidth) return; // phones fire this when the address bar hides
    lastWidth = innerWidth;
    sizeViewport();
    paintScene(player.index, false);
  }, { signal });
  function setNavigation(index: number, playing: boolean) {
    const last = index === L.steps.length - 1;
    for (const id of ["#prev", "#prevArrow", "#mobilePrev"]) $<HTMLButtonElement>(id).disabled = index === 0;
    for (const id of ["#next", "#nextArrow"]) $<HTMLButtonElement>(id).disabled = last;
    $("#lessonFinish").hidden = !last;
    finish.hidden = done;
    completed.hidden = !done;
    mobileNext.disabled = last && done && !nextLesson;
    mobileNext.querySelector("span")!.textContent = last ? (done && nextLesson ? t.nextLesson : t.finishShort) : t.nextLabel;
    app.classList.toggle("playing", playing);
  }
  player.on((p: { index: number; playing: boolean }) => setNavigation(p.index, p.playing));

  function complete(from: HTMLElement) {
    if (done || player.index !== L.steps.length - 1) return;
    recordStep(key!, L.steps.length, L.steps.length, { complete: true });
    done = true;
    setNavigation(player.index, player.playing);
    paintProgress();
    celebrate(from);
    if (mobile.matches) stepCard.scrollIntoView({ block: "center", behavior: reducedMotion.matches ? "instant" : "smooth" });
    if (from === finish || mobileNext.disabled) (nextLesson ?? completed).focus({ preventScroll: true });
  }

  /** Phones: keep the step text and its scene together on screen, unless the reader is further down (code, practice). */
  function moveStep(move: () => void) {
    const reading = mobile.matches && $(".stage").getBoundingClientRect().bottom > 120; // measured before the step resizes the page
    move();
    if (reading) $("#mobileInstruction").scrollIntoView({ block: "start", behavior: reducedMotion.matches ? "instant" : "smooth" });
  }

  stepSelect.addEventListener("change", () => moveStep(() => player.go(Number(stepSelect.value))), { signal });
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || document.querySelector(".sidebar.open, dialog[open]")) return;
    if ((e.target as Element | null)?.closest?.("input, textarea, select, pre, [contenteditable], [role=separator]")) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      if (e.key === "ArrowRight" && player.index < L.steps.length - 1) player.next();
      if (e.key === "ArrowLeft" && player.index > 0) player.prev();
    } else if (e.key.toLowerCase() === "f" && desktop.matches) setPresent(!app.classList.contains("present"));
    else if (e.key.toLowerCase() === "p") player.toggle();
    else if (e.key === "Escape" && app.classList.contains("present")) setPresent(false);
  }, { signal });

  /* Presentation: only the scene and its text, as large as the screen allows. */
  const desktop = matchMedia("(min-width: 1101px)");
  const presentBtn = $("#present");
  function setPresent(on: boolean) {
    app.classList.toggle("present", on);
    presentBtn.setAttribute("aria-pressed", String(on));
    const label = on ? t.exitPresent : t.present;
    presentBtn.setAttribute("aria-label", label);
    presentBtn.title = `${label} (${on ? "Esc" : "F"})`;
    if (on && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => { /* stays in the window */ });
    if (!on && document.fullscreenElement) void document.exitFullscreen();
  }
  presentBtn.addEventListener("click", () => setPresent(!app.classList.contains("present")), { signal });
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && app.classList.contains("present")) setPresent(false); }, { signal });
  desktop.addEventListener("change", () => { if (!desktop.matches) setPresent(false); }, { signal });
  if (document.fullscreenElement && desktop.matches) setPresent(true); // came from the previous lesson's presentation

  /* Phones: swipe the step text (or anything around the scene) to change step. The scene itself scrolls sideways. */
  let touch: { x: number; y: number } | null = null;
  const lessonCard = $(".lesson");
  lessonCard.addEventListener("touchstart", (e) => {
    const one = e.touches.length === 1 && !(wide() && viewport.contains(e.target as Node));
    touch = one && mobile.matches ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  }, { signal, passive: true });
  lessonCard.addEventListener("touchend", (e) => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.x, dy = e.changedTouches[0].clientY - touch.y;
    touch = null;
    if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx) * 0.6 || !getSelection()?.isCollapsed) return;
    if (dx < 0 && player.index < L.steps.length - 1) moveStep(() => player.next());
    if (dx > 0 && player.index > 0) moveStep(() => player.prev());
  }, { signal, passive: true });

  initPreviews(signal);

  const theory = document.querySelector<HTMLDialogElement>("#theoryDialog");
  if (theory) {
    function openTheory() {
      player.stop();
      theory!.showModal();
    }
    $("#openTheory").addEventListener("click", openTheory, { signal });
    const url = new URL(location.href);
    if (url.searchParams.get("theory") === "1") {
      openTheory();
      url.searchParams.delete("theory");
      history.replaceState(history.state, "", url);
    }
    theory.addEventListener("click", (event) => {
      if (event.target === theory) theory.close();
      const section = (event.target as Element).closest<HTMLButtonElement>("button[data-section]");
      if (section) theory.querySelector("#" + CSS.escape(section.dataset.section!))?.scrollIntoView({ block: "start" });
    }, { signal });
  }

  const zoom = $<HTMLDialogElement>("#sceneDialog");
  const pan = $("#scenePan");
  const svg = $<SVGSVGElement>("#scene");
  $("#zoomScene").addEventListener("click", () => {
    player.stop();
    pan.append(svg);
    zoom.showModal();
    pan.scrollLeft = (pan.scrollWidth - pan.clientWidth) / 2;
    pan.scrollTop = (pan.scrollHeight - pan.clientHeight) / 2;
  }, { signal });
  zoom.addEventListener("close", () => { viewport.append(svg); followStep(player.index, false); }, { signal });
  zoom.addEventListener("click", (e) => { if (e.target === zoom) zoom.close(); }, { signal });

  const wrap = $("#wrapCode");
  const code = $("#code");
  const codeStatus = $("#codeStatus");
  const codeText = () => codeLines.map((line) => line.querySelector(".code-text")!.textContent ?? "").join("\n");
  function setWrap(on: boolean) {
    code.classList.toggle("wrap", on);
    wrap.setAttribute("aria-pressed", String(on));
    if (on) code.scrollLeft = 0;
  }
  setWrap(store.get("homelab:wrap-code") !== "false");
  wrap.addEventListener("click", () => {
    const on = !code.classList.contains("wrap");
    setWrap(on);
    store.set("homelab:wrap-code", String(on));
  }, { signal });
  $("#copyCode").addEventListener("click", async () => {
    codeStatus.textContent = "";
    const ok = await copyText(codeText());
    codeStatus.textContent = ok ? t.codeCopied : t.codeCopyFailed;
  }, { signal });

  document.addEventListener("click", (e) => {
    const b = (e.target as Element).closest("button");
    if (!b) return;
    if (b.id === "prev" || b.id === "prevArrow" || b.id === "mobilePrev") moveStep(() => player.prev());
    else if (b.id === "next" || b.id === "nextArrow") player.next();
    else if (b.id === "mobileNext") {
      if (player.index < L.steps.length - 1) moveStep(() => player.next());
      else if (!done) complete(b);
      else nextLesson?.click();
    } else if (b === finish) complete(b);
    else if (b.id === "play") player.toggle();
    else if (b === speedBtn) {
      speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
      store.set("homelab:speed", String(speed));
      showSpeed();
      player.retime();
    }
    else if (b.dataset.go !== undefined) player.go(+b.dataset.go);
    else if (b.id === "replay") {
      const i = player.index;
      if (i === 0) { entered = false; paintScene(0, true); }
      else { scene.state(L.steps[i - 1].scene, { animate: false, fit: L.steps[i - 1].fit }); paintScene(i, true); }
    } else if (b.id === "copyLink") {
      const url = new URL(location.href);
      url.hash = "step-" + (player.index + 1);
      void copyText(url.href).then((ok) => {
        if (!ok) return;
        b.classList.add("ok");
        setTimeout(() => b.classList.remove("ok"), 1400);
      });
    }
  }, { signal });

  initResizers();
}

/** A short burst of paper in the site's colours, from the button that finished the lesson. */
function celebrate(from: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = from.getBoundingClientRect();
  const box = document.createElement("div");
  box.className = "confetti";
  box.style.left = `${r.left + r.width / 2}px`;
  box.style.top = `${r.top}px`;
  document.body.append(box);
  const runs = Array.from({ length: 42 }, (_, k) => {
    const bit = document.createElement("i");
    bit.className = `cf-${k % 4}`;
    box.append(bit);
    const x = (Math.random() - 0.5) * 420, up = 140 + Math.random() * 220, turn = (Math.random() - 0.5) * 900;
    return bit.animate([
      { transform: "translate(0, 0) rotate(0)", opacity: 1, easing: "cubic-bezier(.1, .7, .4, 1)" },
      { transform: `translate(${x * 0.75}px, ${-up}px) rotate(${turn * 0.6}deg)`, opacity: 1, offset: 0.4, easing: "cubic-bezier(.5, 0, .9, .6)" },
      { transform: `translate(${x}px, ${80 + Math.random() * 120}px) rotate(${turn}deg)`, opacity: 0 },
    ], { duration: 1300 + Math.random() * 500, fill: "forwards" }).finished;
  });
  void Promise.allSettled(runs).then(() => box.remove());
}

async function copyText(text: string) {
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* Clipboard permissions may require a selection instead. */ }

  const previous = document.activeElement;
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;inset:0 auto auto 0;opacity:0;pointer-events:none";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
  }
}

/* Drag the inner edge of the course tree / right column. ← → when focused (Shift = bigger), double-click resets. */
const SIZE = { left: { min: 220, max: 420, el: "#sidebar" }, right: { min: 320, max: 620, el: "#aside" } } as const;
type Side = keyof typeof SIZE;

function initResizers() {
  const app = $("#app");
  const mq = matchMedia("(min-width: 1100px)");
  const width = (side: Side) => ($(SIZE[side].el) as HTMLElement).offsetWidth;
  const setWidth = (side: Side, px: number, save = true) => {
    const other = side === "left" ? width("right") : width("left");
    const room = app.clientWidth - 480 - other; // keep the centre >= 480px
    const w = Math.round(Math.max(SIZE[side].min, Math.min(SIZE[side].max, room, px)));
    app.style.setProperty(`--${side}-w`, `${w}px`);
    if (save) store.set(`homelab:${side}-w`, String(w));
  };
  for (const side of ["left", "right"] as Side[]) {
    const saved = Number(store.get(`homelab:${side}-w`));
    if (saved) app.style.setProperty(`--${side}-w`, `${Math.max(SIZE[side].min, Math.min(SIZE[side].max, saved))}px`);
    const h = document.createElement("button");
    h.className = `resizer r-${side}`;
    h.setAttribute("role", "separator");
    h.setAttribute("aria-orientation", "vertical");
    h.setAttribute("aria-label", side === "left" ? "Resize contents" : "Resize side panel");
    $(SIZE[side].el).append(h);
    h.addEventListener("pointerdown", (e) => {
      if (!mq.matches) return;
      e.preventDefault();
      h.setPointerCapture(e.pointerId);
      h.classList.add("dragging");
      document.body.classList.add("resizing");
      const r = app.getBoundingClientRect();
      const move = (ev: PointerEvent) => setWidth(side, side === "left" ? ev.clientX - r.left : r.right - ev.clientX, false);
      const up = () => {
        h.removeEventListener("pointermove", move);
        h.classList.remove("dragging");
        document.body.classList.remove("resizing");
        setWidth(side, width(side));
      };
      h.addEventListener("pointermove", move);
      h.addEventListener("pointerup", up, { once: true });
      h.addEventListener("pointercancel", up, { once: true });
    });
    h.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      e.stopPropagation();
      const d = (e.key === "ArrowRight" ? 1 : -1) * (e.shiftKey ? 48 : 16) * (side === "left" ? 1 : -1);
      setWidth(side, width(side) + d);
    });
    h.addEventListener("dblclick", () => { app.style.removeProperty(`--${side}-w`); store.set(`homelab:${side}-w`, ""); });
  }
}

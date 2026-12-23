/* Home page: the hero card plays one lesson per track in turn. */
import { createPreview, initPreviews } from "./preview";
import { prefersReducedMotion } from "./scene-engine.js";
import { UI } from "./i18n";
import type { Lang } from "./types";

export function initHome(signal: AbortSignal) {
  initHero(signal);
  initPreviews(signal);
}

function initHero(signal: AbortSignal) {
  const host = document.querySelector<HTMLElement>("[data-demo]");
  if (!host) return;
  const t = UI[document.documentElement.lang as Lang];
  const tabs = [...host.querySelectorAll<HTMLButtonElement>("[data-demo-key]")];
  const link = host.querySelector<HTMLAnchorElement>("[data-demo-link]")!;
  const caption = host.querySelector<HTMLElement>("[data-demo-cap]")!;
  const toggle = host.querySelector<HTMLButtonElement>("[data-demo-toggle]")!;
  let at = 0, wanted = !prefersReducedMotion();

  const preview = createPreview(host, {
    signal, pad: 30, interval: 2300,
    onStep: (title, i, n) => { caption.textContent = `${t.step} ${i + 1}/${n} · ${title}`; },
    onEnd: () => { select((at + 1) % tabs.length); },
  });
  function select(i: number) {
    at = i;
    const tab = tabs[i];
    tabs.forEach((b) => b.setAttribute("aria-pressed", String(b === tab)));
    host!.dataset.track = tab.dataset.track;
    link.href = tab.dataset.href!;
    void preview.show(tab.dataset.demoKey!);
  }
  function run(on: boolean) {
    if (on) preview.play(); else preview.pause();
    toggle.setAttribute("aria-pressed", String(!on));
  }
  tabs.forEach((b, i) => b.addEventListener("click", () => select(i), { signal }));
  toggle.hidden = !wanted;
  toggle.addEventListener("click", () => { wanted = !wanted; run(wanted); }, { signal });
  select(0);
  // only while it can be seen
  let seen = false;
  const update = () => run(wanted && seen && !document.hidden);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (wanted) update(); });
  io.observe(host);
  document.addEventListener("visibilitychange", () => { if (wanted) update(); }, { signal });
  signal.addEventListener("abort", () => io.disconnect(), { once: true });
}

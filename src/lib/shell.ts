/* Client code shared by every page: theme, language menu, search, sidebar drawer, progress in the tree. */
import { store } from "./chrome";
import { getProgress, statusOf } from "./progress";
import { UI } from "./i18n";
import type { Lang } from "./types";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T | null;

/** Fill [data-prog-keys] counters/bars and [data-lesson-key] / [data-topic-keys] statuses from this browser's progress. */
export function paintProgress(root: ParentNode = document) {
  const prog = getProgress();
  root.querySelectorAll<HTMLElement>("[data-prog-keys]").forEach((el) => {
    const keys = el.dataset.progKeys!.split(",").filter(Boolean);
    const done = keys.filter((k) => prog[k]?.done).length;
    // only counters/bars that belong to this element, not to a nested [data-prog-keys]
    const own = (sel: string) => [...el.querySelectorAll<HTMLElement>(sel)].filter((n) => n.closest("[data-prog-keys]") === el);
    own("[data-prog-done]").forEach((n) => (n.textContent = String(done)));
    own("[data-prog-bar]").forEach((b) => (b.style.width = keys.length ? `${(done / keys.length) * 100}%` : "0%"));
  });
  root.querySelectorAll<HTMLElement>("[data-lesson-key]").forEach((el) => (el.dataset.status = statusOf(prog[el.dataset.lessonKey!])));
  root.querySelectorAll<HTMLElement>("[data-topic-keys]").forEach((el) => {
    const st = el.dataset.topicKeys!.split(",").filter(Boolean).map((k) => statusOf(prog[k]));
    el.dataset.status = st.length && st.every((x) => x === "done") ? "done" : st.some((x) => x !== "none") ? "started" : "none";
  });
}

function initTheme(signal: AbortSignal) {
  const btn = $("themeBtn");
  const cur = () => document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  btn?.addEventListener("click", () => {
    const next = cur() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    store.set("homelab:theme", next);
  }, { signal });
}

function initLangMenu(signal: AbortSignal) {
  const btn = $("langBtn"), menu = $("langMenu");
  if (!btn || !menu) return;
  const set = (open: boolean) => { menu.hidden = !open; btn.setAttribute("aria-expanded", String(open)); };
  btn.addEventListener("click", (e) => { e.stopPropagation(); set(menu.hasAttribute("hidden")); });
  document.addEventListener("click", (e) => { if (!menu.contains(e.target as Node)) set(false); }, { signal });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); }, { signal });
  // keep the current step when switching language
  menu.querySelectorAll<HTMLAnchorElement>("a").forEach((a) => a.addEventListener("click", () => {
    if (location.hash) a.href = a.href.split("#")[0] + location.hash;
  }));
}

function initSearch(signal: AbortSignal) {
  const data: { t: string; s: string; h: string; r: number; k: string }[] = JSON.parse($("searchIndex")?.textContent || "[]");
  const t = UI[document.documentElement.lang as Lang];
  const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/đ/g, "d").trim();
  const index = data.map((item) => ({ ...item, title: norm(item.t), text: norm(item.t + " " + item.s) }));
  const media = matchMedia("(max-width: 1000px)"); // same width as .mobile-search-btn in shell.css
  const mobile = $<HTMLDialogElement>("mobileSearch");
  let returnFocus: HTMLElement | null = null;
  const open = () => {
    if (!mobile || mobile.open) return;
    returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    mobile.showModal();
    $("mobileSearchInput")?.focus();
  };
  $("mobileSearchBtn")?.addEventListener("click", open, { signal });
  mobile?.addEventListener("click", (e) => { if (e.target === mobile) mobile.close(); }, { signal });
  mobile?.addEventListener("close", () => {
    if (media.matches) returnFocus?.focus({ preventScroll: true });
  }, { signal });
  media.addEventListener("change", () => { if (!media.matches && mobile?.open) mobile.close(); }, { signal });

  for (const box of document.querySelectorAll("[data-search]")) {
    const input = box.querySelector<HTMLInputElement>("input")!;
    const list = box.querySelector<HTMLUListElement>(".search-results")!;
    let selected = 0;

    function hide() {
      list.hidden = true;
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
    }
    function select(next: number) {
      const options = [...list.querySelectorAll<HTMLElement>('[role="option"]')];
      if (!options.length) return;
      const current = options[(selected = (next + options.length) % options.length)];
      options.forEach((option) => option.setAttribute("aria-selected", String(option === current)));
      input.setAttribute("aria-activedescendant", current.id);
      const bottom = current.offsetTop + current.offsetHeight;
      if (current.offsetTop < list.scrollTop) list.scrollTop = current.offsetTop;
      if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
    }
    function render() {
      const query = norm(input.value);
      if (!query) { hide(); return; }
      const terms = query.split(/\s+/);
      const rank = (title: string) => Number(title === query) * 2 + Number(title.startsWith(query));
      const hits = index.filter((item) => terms.every((term) => item.text.includes(term)))
        .sort((a, b) => b.r - a.r || rank(b.title) - rank(a.title))
        .slice(0, 8);
      list.replaceChildren();
      hits.forEach((item, i) => {
        const entry = document.createElement("li");
        entry.id = list.id + "-" + i;
        entry.setAttribute("role", "option");
        const link = document.createElement("a");
        link.href = item.h;
        link.dataset.track = item.k;
        link.tabIndex = -1;
        link.classList.toggle("soon", !item.r);
        const name = document.createElement("b"), detail = document.createElement("span");
        name.textContent = item.t;
        detail.textContent = item.s;
        link.append(name, detail);
        entry.append(link);
        list.append(entry);
      });
      if (!hits.length) {
        const empty = document.createElement("li");
        empty.className = "none";
        empty.setAttribute("role", "option");
        empty.setAttribute("aria-disabled", "true");
        empty.textContent = t.noResults;
        list.append(empty);
      }
      list.hidden = false;
      list.scrollTop = 0;
      input.setAttribute("aria-expanded", "true");
      if (hits.length) select(0);
      else input.removeAttribute("aria-activedescendant");
    }

    input.addEventListener("input", render, { signal });
    input.addEventListener("focus", render, { signal });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (list.hidden) render();
        else select(selected + (e.key === "ArrowDown" ? 1 : -1));
      } else if (e.key === "Enter") {
        const link = list.querySelector<HTMLAnchorElement>('li[aria-selected="true"] a');
        if (link && !list.hidden) { e.preventDefault(); link.click(); }
      } else if (e.key === "Escape") {
        e.preventDefault();
        if (box.closest("dialog")) mobile?.close();
        else hide();
      } else if (e.key === "Tab") hide();
    }, { signal });
    list.addEventListener("click", (e) => {
      if ((e.target as Element).closest("a")) {
        hide();
        if (box.closest("dialog")) mobile?.close();
      }
    }, { signal });
    document.addEventListener("click", (e) => { if (!box.contains(e.target as Node)) hide(); }, { signal });
    if (box.closest("dialog")) mobile?.addEventListener("close", hide, { signal });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key !== "/" || (e.target as Element).closest("input, textarea, select, [contenteditable], dialog[open]")) return;
    if (document.querySelector(".sidebar.open")) return;
    e.preventDefault();
    if (media.matches) open();
    else $("searchInput")?.focus();
  }, { signal });
}

function initDrawer(signal: AbortSignal) {
  const btn = $("drawerBtn"), close = $("closeDrawer"), side = $("sidebar"), scrim = $("scrim");
  if (!btn || !close || !side || !scrim) return;
  const media = matchMedia("(max-width: 1100px)");
  const app = $("app")!;
  const outside = [...app.querySelectorAll<HTMLElement>(".topbar, #main, #aside")];
  const focusable = () => [...side.querySelectorAll<HTMLElement>("button, a[href], summary")]
    .filter((el) => {
      const folder = el.closest("details:not([open])");
      return el.getClientRects().length && !el.hasAttribute("disabled")
        && (!folder || el === folder.firstElementChild);
    });

  function set(open: boolean, restore = false) {
    side!.classList.toggle("open", open);
    side!.inert = media.matches && !open;
    if (open) {
      side!.setAttribute("role", "dialog");
      side!.setAttribute("aria-modal", "true");
      side!.setAttribute("aria-label", UI[document.documentElement.lang as Lang].course);
    } else {
      side!.removeAttribute("role");
      side!.removeAttribute("aria-modal");
      side!.removeAttribute("aria-label");
    }
    scrim!.hidden = !open;
    btn!.setAttribute("aria-expanded", String(open));
    app.classList.toggle("drawer-open", open);
    outside.forEach((el) => { el.inert = open; });
    if (open) (side!.querySelector<HTMLElement>('.file[aria-current="page"]') ?? close!).focus();
    else if (restore && media.matches) btn!.focus({ preventScroll: true });
  }
  // wide screens: the tree can be put away; the same menu button brings it back
  const tree = (show: boolean) => {
    if (show) delete document.documentElement.dataset.tree; else document.documentElement.dataset.tree = "off";
    store.set("homelab:tree", show ? "" : "off");
    (show ? $("treeHide") : btn)?.focus({ preventScroll: true });
  };
  $("treeHide")?.addEventListener("click", () => tree(false), { signal });
  btn.addEventListener("click", () => (media.matches ? set(true) : tree(true)), { signal });
  close.addEventListener("click", () => set(false, true), { signal });
  scrim.addEventListener("click", () => set(false, true), { signal });
  media.addEventListener("change", () => set(false), { signal });
  document.addEventListener("keydown", (e) => {
    if (!side.classList.contains("open")) return;
    if (e.key === "Escape") { e.preventDefault(); set(false, true); }
    if (e.key !== "Tab") return;
    const links = focusable();
    const boundary = e.shiftKey ? links[0] : links.at(-1);
    if (document.activeElement === boundary || !side.contains(document.activeElement)) {
      e.preventDefault();
      (e.shiftKey ? links.at(-1) : links[0])?.focus();
    }
  }, { signal });
  signal.addEventListener("abort", () => set(false), { once: true });
  set(false);
}

/** Home button: the unfinished lesson opened last, else the first one not finished after the last finished lesson. */
function initHomeResume() {
  const start = $<HTMLAnchorElement>("homeStart"), label = $("homeStartLabel");
  if (!start || !label) return;
  const t = UI[document.documentElement.lang as Lang];
  const progress = getProgress();
  const data: { t: string; h: string; r: number }[] = JSON.parse($("searchIndex")?.textContent || "[]");
  const lessons = data.filter((l) => l.r).map((l) => ({ ...l, p: progress[l.h.split("/").filter(Boolean).slice(1).join("/")] }));
  const latest = (list: typeof lessons) => list.sort((a, b) => b.p.at.localeCompare(a.p.at))[0];
  const open = latest(lessons.filter((l) => l.p && !l.p.done));
  if (open) {
    start.href = `${open.h}#step-${open.p.step}`;
    label.textContent = `${t.resumeAt.replace("{step}", String(open.p.step))} · ${open.t}`;
    return;
  }
  const last = latest(lessons.filter((l) => l.p?.done));
  if (!last) return;
  const at = lessons.findIndex((l) => l.h === last.h);
  const next = [...lessons.slice(at + 1), ...lessons.slice(0, at)].find((l) => !l.p?.done);
  if (!next) return;
  start.href = next.h;
  label.textContent = `${t.nextLesson}: ${next.t}`;
}

function initResume() {
  const start = $<HTMLAnchorElement>("trackStart");
  const label = $("trackStartLabel");
  if (!start || !label) return;
  const progress = getProgress();
  const entries = [...document.querySelectorAll<HTMLElement>(".chapter-grid li[data-lesson-key]")];
  /** The button and the thumbnail above it lead to the same lesson. */
  const point = (href: string, key: string) => {
    start.href = href;
    const thumb = $<HTMLAnchorElement>("trackPreview");
    if (thumb) { thumb.href = href; thumb.dataset.preview = key; }
  };
  const name = (a: HTMLAnchorElement) => a.children[1].textContent!.trim();
  const candidate = entries
    .map((entry) => ({ key: entry.dataset.lessonKey!, link: entry.querySelector<HTMLAnchorElement>("a")!, progress: progress[entry.dataset.lessonKey!] }))
    .filter(({ progress }) => progress && !progress.done && Number.isInteger(progress.step) && progress.step > 0)
    .sort((a, b) => b.progress.at.localeCompare(a.progress.at))[0];
  if (!candidate) {
    const row = entries.find((entry) => !progress[entry.dataset.lessonKey!]?.done);
    const next = row?.querySelector("a");
    if (row && next && row !== entries[0]) {
      point(next.href, row.dataset.lessonKey!);
      label.textContent = `${UI[document.documentElement.lang as Lang].nextLesson}: ${name(next)}`;
    }
    return;
  }
  const step = candidate.progress.step;
  point(candidate.link.href + "#step-" + step, candidate.key);
  label.textContent = UI[document.documentElement.lang as Lang].resumeAt.replace("{step}", String(step))
    + " · " + name(candidate.link);
}

/** Set up the shell of the current page. `signal` aborts when the page is swapped out. */
export function initShell(signal: AbortSignal) {
  store.set("homelab:lang", document.documentElement.lang);
  initTheme(signal);
  initLangMenu(signal);
  initSearch(signal);
  initDrawer(signal);
  paintProgress();
  initResume();
  initHomeResume();
  // keep the open lesson visible in a long tree
  if (!matchMedia("(max-width: 1100px)").matches) {
    document.querySelector(".tree .file[aria-current]")?.scrollIntoView({ block: "nearest" });
  }
}

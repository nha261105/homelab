import type { Lesson } from "../../../lib/types";

// a packet travels along a link and stays in the middle of it
const send = (follow: string, cls = "is-active", delay = 280) => ({ follow, at: 0.55, from: { at: 0.15, o: 0 }, o: 1, cls, delay, dur: 420 });
const draw = (cls = "", delay = 0) => ({ p: 1, from: { p: 0 }, cls, delay, dur: 380 });

type Win = [text: string, burn: string, w: number, cls: string];
const NONE: Win = ["? / ?", "burn ?", 0, ""];
const S20: Win = ["20 / 1000", "20×", 160, "is-warn"];
// both windows: label on the window, burn rate as a bar (8 px per 1×, threshold 10× = half)
const windows = (s: Win, l: Win) => ({
  short: { text: s[0], cls: s[3] }, sBar: { text: s[1], w: s[2], cls: s[3] },
  long: { text: l[0], cls: l[3] }, lBar: { text: l[1], w: l[2], cls: l[3] },
});

export const lesson: Lesson = {
  track: "swe", topic: "observability", slug: "metrics-and-alerting",
  title: { vi: "Metrics và SLO Alerting", en: "Metrics and SLO alerting" },
  added: "2026-11-29",
  summary: { vi: "SLO 99,9% cho phép tỷ lệ lỗi 0,1%. Burn Rate là tỷ lệ lỗi hiện tại chia mức đó.", en: "A 99.9% SLO permits a 0.1% error rate. Burn rate divides the current error rate by that allowance." },
  level: "hard", minutes: 8, time: "Observability", memory: "Burn Rate",
  goal: { vi: "Đối chiếu <code>Long 20×</code>.", en: "Verify <code>Long 20×</code>." },
  codeLang: "TypeScript",
  code: [
    "const allowed=0.001;",
    "type ErrorWindow = {errors: number; total: number};",
    "function evaluate(short: ErrorWindow, long: ErrorWindow) {",
    "  const burn = (rows: ErrorWindow) =&gt; rows.errors / rows.total / allowed;",
    "  const a=burn(short), b=burn(long);",
    "  console.log(a.toFixed(1),b.toFixed(1),a&gt;=10 &amp;&amp; b&gt;=10?\"page\":\"keep watching\");",
    "}",
    "evaluate({errors:20,total:1000},{errors:20,total:20000});",
    "evaluate({errors:20,total:1000},{errors:400,total:20000});",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Google SRE", name: "Alerting on SLOs", lv: "★☆☆", url: "https://sre.google/workbook/alerting-on-slos/" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang đo", en: "measuring" } },
    { cls: "wa", label: { vi: "đốt nhanh / đang page", en: "fast burn / paged" } },
    { cls: "tle", label: { vi: "vượt ngưỡng", en: "over threshold" } },
    { cls: "dim", label: { vi: "chưa dùng", en: "not used yet" } },
  ],
  entrance: ["app", "short", "long", "rule", "oncall", "dash"],
  steps: [
    {
      title: { vi: "Đặt ngưỡng Error Budget", en: "Set the budget threshold" }, kind: "problem",
      body: { vi: "SLO 99,9% cho phép tỷ lệ lỗi 0,1%. Burn Rate là tỷ lệ lỗi hiện tại chia mức đó.", en: "A 99.9% SLO permits a 0.1% error rate. Burn rate divides the current error rate by that allowance." },
      lines: [1], watch: { state: "SLO 99.9%" }, verdict: "run", fit: "all",
      scene: {
        ...windows(NONE, NONE),
        app: { cls: "is-active" }, rule: { text: "≥10× both", cls: "is-active" }, budget: { o: 1, cls: "is-active" },
        oncall: { text: "quiet", o: 0.6 }, dash: { text: "idle", o: 0.6 },
      },
    },
    {
      title: { vi: "Đọc cửa sổ ngắn", en: "Read the short window" }, kind: "concept",
      body: { vi: "20 lỗi trong 1.000 lượt là 2%, hay 20 lần tốc độ ngân sách.", en: "Twenty errors out of 1,000 is 2%, or 20 times the budget rate." },
      lines: [4], watch: { state: "Short 20×" }, verdict: "run", fit: "all",
      scene: {
        ...windows(S20, NONE),
        app: { cls: "is-active" }, rule: { text: "≥10× both" }, budget: { o: 1 },
        oncall: { text: "quiet", o: 0.6 }, dash: { text: "idle", o: 0.6 },
        a2s: draw(), errS: send("a2s", "is-warn"),
      },
    },
    {
      title: { vi: "Xác nhận ở cửa sổ dài", en: "Confirm in a longer window" }, kind: "step",
      body: { vi: "Với 20 lỗi trong 20.000 request, cửa sổ dài chỉ 1×. Cặp điều kiện chưa đủ để page.", en: "With 20 failures in 20,000 requests, the longer window is just 1×. The paired condition does not page." },
      lines: [6], watch: { state: "Long 1×" }, verdict: "run", fit: "all",
      scene: {
        ...windows(S20, ["20 / 20000", "1×", 8, "is-active"]),
        rule: { text: "no page", cls: "is-active", delay: 640 }, budget: { o: 1 },
        oncall: { text: "quiet", o: 0.6 }, dash: { text: "idle", o: 0.6 },
        a2s: { p: 1 }, a2l: draw(), errL: send("a2l"),
        s2r: draw("v-lt", 500), l2r: draw("v-eq", 500),
      },
    },
    {
      title: { vi: "Báo khi cả hai vượt ngưỡng", en: "Page when both exceed the threshold" }, kind: "answer",
      body: { vi: "Ca kéo dài có 400 lỗi trên 20.000, nên cả hai là 20×, vượt ngưỡng demo 10×.", en: "The sustained case has 400 failures in 20,000. Both windows are at 20×, above the example threshold of 10×." },
      lines: [8], watch: { state: "Long 20×" }, verdict: "ac", fit: "all",
      scene: {
        ...windows(S20, ["400 / 20000", "20×", 160, "is-bad"]),
        rule: { text: "PAGE", cls: "is-bad", delay: 640, fx: "shake" }, budget: { o: 1 },
        oncall: { text: "paged", cls: "is-warn", delay: 900 }, dash: { text: "idle", o: 0.6 },
        a2s: { p: 1 }, a2l: { p: 1, cls: "v-lt" }, err400: send("a2l", "is-bad", 0),
        s2r: { p: 1, cls: "v-lt" }, l2r: draw("v-lt", 400), r2o: draw("v-lt", 640), page: send("r2o", "is-bad", 800),
      },
    },
    {
      title: { vi: "Dùng thêm metric để điều tra", en: "Use metrics to diagnose the page" }, kind: "recap",
      body: { vi: "Chạy hai ca, rồi đối chiếu dashboard với traffic, p95 và số Client chờ DB. Dashboard giúp tìm nguyên nhân của alert.", en: "Run both cases, then correlate traffic, p95, and clients waiting for the DB. The dashboard helps diagnose the alert." },
      lines: [9], watch: { state: "Dashboard" }, verdict: "ac", fit: "all",
      scene: {
        ...windows(S20, ["400 / 20000", "20×", 160, "is-bad"]),
        rule: { text: "PAGE", cls: "is-bad" }, budget: { o: 1 },
        oncall: { text: "paged", cls: "is-active" }, dash: { text: "diagnose", cls: "is-active", delay: 640 },
        a2s: { p: 1 }, a2l: { p: 1 }, s2r: { p: 1, cls: "v-lt" }, l2r: { p: 1, cls: "v-lt" }, r2o: { p: 1 },
        a2d: draw("v-eq"), metrics: send("a2d"),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("app", { shape: shapes.server({ title: "SERVICE", label: "api", w: 150 }), x: -4.8, y: 0, shadow: true });
  scene.add("short", { shape: shapes.entity({ icon: "clock", title: "SHORT WINDOW", label: "? / ?", w: 172 }), x: 0, y: 0, shadow: true });
  scene.add("sBar", { shape: shapes.bar({ maxW: 160, label: "burn ?" }), x: 0, y: 1.4, w: 0 });
  scene.add("long", { shape: shapes.entity({ icon: "calendar", title: "LONG WINDOW", label: "? / ?", w: 172 }), x: 0, y: 6.5, shadow: true });
  scene.add("lBar", { shape: shapes.bar({ maxW: 160, label: "burn ?" }), x: 0, y: 7.9, w: 0 });
  scene.add("rule", { shape: shapes.entity({ icon: "bell", title: "ALERT RULE", label: "≥10× both", w: 172 }), x: 4.8, y: 0, shadow: true });
  scene.add("budget", { shape: shapes.pill({ text: "allowed 0.1%" }), x: 4.8, y: -3.2 });
  scene.add("oncall", { shape: shapes.entity({ icon: "user", title: "ON-CALL", label: "quiet", w: 160 }), x: 4.8, y: 6.5, shadow: true });
  scene.add("dash", { shape: shapes.entity({ icon: "chart", title: "DASHBOARD", label: "idle", sub: "traffic · p95 · DB wait", w: 172 }), x: -4.8, y: 6.5, shadow: true });
  for (const [id, text] of [["errS", "20 err"], ["errL", "20 err"], ["err400", "400 err"], ["page", "page"], ["metrics", "metrics"]])
    scene.add(id, { shape: shapes.packet({ text }), o: 0, at: 0.5 });
  scene.link("a2s", { from: "app", to: "short", anchor: "center", arrow: true, bend: 0 });
  scene.link("a2l", { from: "app", to: "long", anchor: "center", arrow: true, bend: 0 });
  scene.link("s2r", { from: "short", to: "rule", anchor: "center", arrow: true, bend: 0 });
  scene.link("l2r", { from: "long", to: "rule", anchor: "center", arrow: true, bend: 0 });
  scene.link("r2o", { from: "rule", to: "oncall", anchor: "center", arrow: true, bend: 0 });
  scene.link("a2d", { from: "app", to: "dash", anchor: "center", arrow: true, bend: 0 });
}

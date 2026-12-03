import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Đặt ngưỡng Error Budget", en: "Set the budget threshold" }, kind: "problem",
      body: { vi: "SLO 99,9% cho phép tỷ lệ lỗi 0,1%. Burn Rate là tỷ lệ lỗi hiện tại chia mức đó.", en: "A 99.9% SLO permits a 0.1% error rate. Burn rate divides the current error rate by that allowance." },
      lines: [1], watch: { state: "SLO 99.9%" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Đọc cửa sổ ngắn", en: "Read the short window" }, kind: "concept",
      body: { vi: "20 lỗi trong 1.000 lượt là 2%, hay 20 lần tốc độ ngân sách.", en: "Twenty errors out of 1,000 is 2%, or 20 times the budget rate." },
      lines: [4], watch: { state: "Short 20×" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Xác nhận ở cửa sổ dài", en: "Confirm in a longer window" }, kind: "step",
      body: { vi: "Với 20 lỗi trong 20.000 request, cửa sổ dài chỉ 1×. Cặp điều kiện chưa đủ để page.", en: "With 20 failures in 20,000 requests, the longer window is just 1×. The paired condition does not page." },
      lines: [6], watch: { state: "Long 1×" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Báo khi cả hai vượt ngưỡng", en: "Page when both exceed the threshold" }, kind: "answer",
      body: { vi: "Ca kéo dài có 400 lỗi trên 20.000, nên cả hai là 20×, vượt ngưỡng demo 10×.", en: "The sustained case has 400 failures in 20,000. Both windows are at 20×, above the example threshold of 10×." },
      lines: [8], watch: { state: "Long 20×" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Dùng thêm metric để điều tra", en: "Use metrics to diagnose the page" }, kind: "recap",
      body: { vi: "Chạy hai ca, rồi đối chiếu dashboard với traffic, p95 và số Client chờ DB. Dashboard giúp tìm nguyên nhân của alert.", en: "Run both cases, then correlate traffic, p95, and clients waiting for the DB. The dashboard helps diagnose the alert." },
      lines: [9], watch: { state: "Dashboard" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1 },
        edge24: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "SLO 99.9%", w: 106, h: 38 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Short 20×", w: 106, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Long 1×", w: 86, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Long 20×", w: 96, h: 38 }), x: -1.58, y: 5.1, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Dashboard", w: 106, h: 38 }), x: 1.58, y: 5.1, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

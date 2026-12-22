import type { Lesson } from "../../../lib/types";

// a packet travels along a link and stays in the middle of it
const send = (follow: string, cls = "is-active", delay = 280) => ({ follow, at: 0.55, from: { at: 0.15, o: 0 }, o: 1, cls, delay, dur: 420 });
const draw = (cls = "", delay = 0) => ({ p: 1, from: { p: 0 }, cls, delay, dur: 380 });

// timeline scale: 1.5 px per ms, so the root (0–240) is 360 px and the DB child starts 60 px in
const http = (cls = "") => ({ text: "http · 0–240 ms", w: 360, cls });
const span = (text: string, sub: string, w: number, cls = "is-active") => ({ text, sub, w, cls, o: 1 });

export const lesson: Lesson = {
  track: "swe", topic: "observability", slug: "trace-and-spans",
  title: { vi: "Trace và Span", en: "Traces and spans" },
  added: "2026-11-29",
  summary: { vi: "HTTP span bao từ 0 tới 240 ms. Nó ghi khoảng thời gian đo ở Service.", en: "The HTTP span runs from 0 to 240 ms. It measures the interval inside the service." },
  level: "hard", minutes: 8, time: "Observability", memory: "Span Timing",
  goal: { vi: "Đối chiếu <code>DB: 75%</code>.", en: "Verify <code>DB: 75%</code>." },
  codeLang: "TypeScript",
  code: [
    "const spans=[",
    "  {id:\"http\",parent:null,start:0,end:240},",
    "  {id:\"db\",parent:\"http\",start:40,end:220}",
    "];",
    "for (const span of spans)",
    "  console.log(span.id, span.end-span.start);",
    "console.log((spans[1].end-spans[1].start)/(spans[0].end-spans[0].start));",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "OpenTelemetry", name: "Signals", lv: "★☆☆", url: "https://opentelemetry.io/docs/concepts/signals/" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "span đang đọc", en: "span in focus" } },
    { cls: "wa", label: { vi: "nơi tốn thời gian", en: "where time goes" } },
    { cls: "ac", label: { vi: "một trace", en: "one trace" } },
    { cls: "dim", label: { vi: "chưa đo", en: "not measured yet" } },
  ],
  entrance: ["client", "svc", "db", "http", "span"],
  steps: [
    {
      title: { vi: "Đọc root span", en: "Read the root span" }, kind: "problem",
      body: { vi: "HTTP span bao từ 0 tới 240 ms. Nó ghi khoảng thời gian đo ở Service.", en: "The HTTP span runs from 0 to 240 ms. It measures the interval inside the service." },
      lines: [1], watch: { state: "HTTP" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active" }, svc: { cls: "is-active" }, db: { o: 0.55 },
        http: { ...http("is-active"), from: { w: 0 }, delay: 500, dur: 600 }, span: { text: "db", sub: "", w: 0, o: 0 },
        c2s: draw(), get: send("c2s"),
      },
    },
    {
      title: { vi: "Nối span con với cha", en: "Connect child to parent" }, kind: "concept",
      body: { vi: "DB span bắt đầu ở 40 ms và có parent là HTTP span trong trace.", en: "The DB span starts at 40 ms and has the HTTP span as its parent." },
      lines: [3], watch: { state: "DB +40" }, verdict: "run", fit: "all",
      scene: {
        db: { cls: "is-active" },
        http: http(), span: { ...span("db · starts 40", "parent: http", 30), from: { w: 0, o: 0 }, delay: 500 },
        c2s: { p: 1 }, s2d: draw(), query: send("s2d"), parent: draw("v-eq", 640),
      },
    },
    {
      title: { vi: "Tính thời gian chờ DB", en: "Calculate DB duration" }, kind: "step",
      body: { vi: "Hiệu 220 − 40 cho 180 ms. Khoảng còn lại ngoài span con trong ví dụ là 60 ms.", en: "The difference, 220 minus 40, is 180 ms. The time outside the child in this example is 60 ms." },
      lines: [4], watch: { state: "End 220" }, verdict: "run", fit: "all",
      scene: {
        db: {},
        http: http(), span: { ...span("db · 180 ms", "220 − 40 = 180 · outside: 60", 270), dur: 600, delay: 300 },
        c2s: { p: 1 }, d2s: draw("v-eq"), rows: send("d2s"), parent: { p: 1, cls: "v-eq" },
      },
    },
    {
      title: { vi: "Xác định chỗ cần đo sâu", en: "Find where to investigate" }, kind: "answer",
      body: { vi: "180 ms bằng 75% thời lượng root. Đo tiếp thời gian đợi pool và thời gian chạy query bên trong span DB.", en: "The DB accounts for 75% of root duration. Separate pool wait from query execution inside that span." },
      lines: [6], watch: { state: "DB: 75%" }, verdict: "ac", fit: "all",
      scene: {
        db: { cls: "is-warn" },
        http: http(), span: span("db · 75%", "180 / 240 ms", 270, "is-warn"),
        c2s: { p: 1 }, s2d: { p: 1 }, parent: { p: 1, cls: "v-eq" },
        pool: { o: 1, from: { o: 0 }, delay: 400 }, exec: { o: 1, from: { o: 0 }, delay: 640 },
      },
    },
    {
      title: { vi: "Đối chiếu dữ liệu thật", en: "Compare with a real trace" }, kind: "recap",
      body: { vi: "Chạy fixture rồi thêm span HTTP và DB cho app. Khi span chồng nhau, xem timeline thay vì cộng mọi duration.", en: "Run the fixture and instrument HTTP and DB spans in an app. For overlapping spans, inspect the timeline rather than adding all durations." },
      lines: [7], watch: { state: "One trace ID" }, verdict: "ac", fit: "all",
      scene: {
        client: {}, svc: { cls: "is-good" }, db: { cls: "is-good" },
        http: http("is-good"), span: span("db · 40–220", "inside http, not added to it", 270, "is-good"),
        c2s: { p: 1 }, s2d: { p: 1, cls: "v-eq" }, parent: { p: 1, cls: "v-eq" },
        trace: { o: 1, cls: "v-eq", from: { o: 0, s: 0.7 }, delay: 500, ease: "back" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ label: "request" }), x: -5, y: 0, shadow: true });
  scene.add("svc", { shape: shapes.server({ title: "SERVICE", label: "api", w: 160 }), x: 0, y: 0, shadow: true });
  scene.add("db", { shape: shapes.db({ label: "query" }), x: 5, y: 0, shadow: true });
  scene.add("http", { shape: shapes.bar({ maxW: 360, label: "http · 0–240 ms" }), x: 0, y: 3.6, w: 360 });
  // offset so the child's left edge sits 60 px (40 ms) after the root's
  scene.add("span", { shape: shapes.bar({ maxW: 270, label: "db", sub: "" }), x: 15 / 62, y: 6.2, w: 0, o: 0 });
  scene.add("trace", { shape: shapes.pill({ text: "1 trace ID" }), x: 0, y: -3.2, o: 0 });
  scene.add("pool", { shape: shapes.pill({ text: "pool wait ?" }), x: -1, y: 8.4, o: 0 });
  scene.add("exec", { shape: shapes.pill({ text: "query run ?" }), x: 1.5, y: 8.4, o: 0 });
  for (const [id, text] of [["get", "GET"], ["query", "SQL"], ["rows", "rows"]])
    scene.add(id, { shape: shapes.packet({ text }), o: 0, at: 0.5 });
  scene.link("c2s", { from: "client", to: "svc", anchor: "center", arrow: true, bend: 0 });
  scene.link("s2d", { from: "svc", to: "db", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("d2s", { from: "db", to: "svc", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("parent", { from: "http", to: "span", anchor: "center", arrow: true, bend: 0 });
}

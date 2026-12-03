import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Đọc root span", en: "Read the root span" }, kind: "problem",
      body: { vi: "HTTP span bao từ 0 tới 240 ms. Nó ghi khoảng thời gian đo ở Service.", en: "The HTTP span runs from 0 to 240 ms. It measures the interval inside the service." },
      lines: [1], watch: { state: "HTTP" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Nối span con với cha", en: "Connect child to parent" }, kind: "concept",
      body: { vi: "DB span bắt đầu ở 40 ms và có parent là HTTP span trong trace.", en: "The DB span starts at 40 ms and has the HTTP span as its parent." },
      lines: [3], watch: { state: "DB +40" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Tính thời gian chờ DB", en: "Calculate DB duration" }, kind: "step",
      body: { vi: "Hiệu 220 − 40 cho 180 ms. Khoảng còn lại ngoài span con trong ví dụ là 60 ms.", en: "The difference, 220 minus 40, is 180 ms. The time outside the child in this example is 60 ms." },
      lines: [4], watch: { state: "End 220" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Xác định chỗ cần đo sâu", en: "Find where to investigate" }, kind: "answer",
      body: { vi: "180 ms bằng 75% thời lượng root. Đo tiếp thời gian đợi pool và thời gian chạy query bên trong span DB.", en: "The DB accounts for 75% of root duration. Separate pool wait from query execution inside that span." },
      lines: [6], watch: { state: "DB: 75%" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đối chiếu dữ liệu thật", en: "Compare with a real trace" }, kind: "recap",
      body: { vi: "Chạy fixture rồi thêm span HTTP và DB cho app. Khi span chồng nhau, xem timeline thay vì cộng mọi duration.", en: "Run the fixture and instrument HTTP and DB spans in an app. For overlapping spans, inspect the timeline rather than adding all durations." },
      lines: [7], watch: { state: "One trace ID" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1 },
        edge34: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "HTTP", w: 64, h: 38 }), x: -1.65, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "DB +40", w: 76, h: 38 }), x: 0, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "End 220", w: 86, h: 38 }), x: 1.65, y: 0, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "DB: 75%", w: 86, h: 38 }), x: 1.1, y: 3.15, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "One trace ID", w: 136, h: 38 }), x: -1.1, y: 3.15, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

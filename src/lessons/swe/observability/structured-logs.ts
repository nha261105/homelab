import type { Lesson } from "../../../lib/types";

// a packet travels along a link and stays in the middle of it
const send = (follow: string, cls = "is-active", delay = 280) => ({ follow, at: 0.55, from: { at: 0.15, o: 0 }, o: 1, cls, delay, dur: 420 });
const draw = (cls = "", delay = 0) => ({ p: 1, from: { p: 0 }, cls, delay, dur: 380 });

// the log file: one lane per JSON line, in write order (r42 = lines 0, 2, 4)
const OUT = { cls: "is-out", o: 0.55 };
const lines = <A, B>(a: A, b: B) => ({ l0: a, l1: b, l2: a, l3: b, l4: a });

export const lesson: Lesson = {
  track: "swe", topic: "observability", slug: "structured-logs",
  title: { vi: "Structured Logging", en: "Structured logging" },
  added: "2026-11-29",
  summary: { vi: "Mỗi dòng JSON chứa thời điểm, event và request ID. Request r42 bắt đầu ở 0 ms.", en: "Each JSON line has a timestamp, event, and request ID. Request r42 starts at 0 ms." },
  level: "hard", minutes: 8, time: "Observability", memory: "JSON Lines",
  goal: { vi: "Đối chiếu <code>0 → 4 → 9 ms</code>.", en: "Verify <code>0 → 4 → 9 ms</code>." },
  codeLang: "TypeScript",
  code: [
    "const events: [ms: number, requestId: string, event: string][] = [",
    "  [0,\"r42\",\"request.start\"],[2,\"r43\",\"request.start\"],",
    "  [4,\"r42\",\"db.done\"],[7,\"r43\",\"request.end\"],[9,\"r42\",\"request.end\"]",
    "];",
    "for(const [ms,requestId,event] of events)",
    "  console.log(JSON.stringify({ms,requestId,event}));",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "OpenTelemetry", name: "Signals", lv: "★☆☆", url: "https://opentelemetry.io/docs/concepts/signals/" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang ghi / đang lọc", en: "writing / filtering" } },
    { cls: "ac", label: { vi: "kết quả lọc", en: "filtered result" } },
    { cls: "dim", label: { vi: "bị lọc bỏ", en: "filtered out" } },
  ],
  entrance: ["app", "l0", "l1", "l2", "l3", "l4", "jq", "svc"],
  steps: [
    {
      title: { vi: "Ghi log có cấu trúc", en: "Capture structured events" }, kind: "problem",
      body: { vi: "Mỗi dòng JSON chứa thời điểm, event và request ID. Request r42 bắt đầu ở 0 ms.", en: "Each JSON line has a timestamp, event, and request ID. Request r42 starts at 0 ms." },
      lines: [1], watch: { state: "r42 starts" }, verdict: "run", fit: "all",
      scene: {
        app: { cls: "is-active" }, ...lines({ o: 0 }, { o: 0 }), l0: { cls: "is-active", from: { o: 0 }, delay: 560 },
        jq: { text: "—", sub: "", o: 0.6 }, svc: { text: "requestId", o: 0.6 },
        write: { p: 1, from: { p: 0 }, ends: ["app", "l0"], dur: 380 }, w42: send("write"),
      },
    },
    {
      title: { vi: "Hai request chạy xen kẽ", en: "Observe interleaved requests" }, kind: "concept",
      body: { vi: "r43 bắt đầu ở 2 ms trước khi r42 kết thúc. Dòng kề nhau có thể thuộc hai request khác nhau.", en: "r43 starts at 2 ms before r42 ends. Adjacent lines can belong to different requests." },
      lines: [2], watch: { state: "r43 starts" }, verdict: "run", fit: "all",
      scene: {
        app: { cls: "is-active" }, ...lines({ o: 0 }, { o: 0 }), l0: {}, l1: { cls: "is-active", from: { o: 0 }, delay: 560 },
        jq: { text: "—", sub: "", o: 0.6 }, svc: { text: "requestId", o: 0.6 },
        write: { p: 1, from: { p: 0 }, ends: ["app", "l1"], dur: 380 }, w43: send("write"),
      },
    },
    {
      title: { vi: "Lọc theo request ID", en: "Filter by request ID" }, kind: "step",
      body: { vi: "Dùng <code>node logs.mjs &gt; requests.jsonl</code> rồi <code>jq -c 'select(.requestId==\"r42\")' requests.jsonl</code>.", en: "Use <code>node logs.mjs &gt; requests.jsonl</code> and then <code>jq -c 'select(.requestId==\"r42\")' requests.jsonl</code>." },
      lines: [4], watch: { state: "Filter r42" }, verdict: "run", fit: "all",
      scene: {
        ...lines({ cls: "is-active", delay: 500 }, { ...OUT, delay: 500 }),
        jq: { text: "r42", sub: "select requestId", cls: "is-active" }, svc: { text: "requestId", o: 0.6 },
        read: draw(), f42: send("read"),
      },
    },
    {
      title: { vi: "Khôi phục trình tự", en: "Reconstruct the sequence" }, kind: "answer",
      body: { vi: "Lọc r42 còn start, db.done, end ở các mốc 0, 4 và 9 ms.", en: "Filtering r42 leaves start, db.done, and end at 0, 4, and 9 ms." },
      lines: [5], watch: { state: "0 → 4 → 9 ms" }, verdict: "ac", fit: "all",
      scene: {
        ...lines({ cls: "is-good", delay: 300 }, OUT),
        jq: { text: "r42", sub: "0 → 4 → 9 ms", cls: "is-good", delay: 640, fx: "hop" }, svc: { text: "requestId", o: 0.6 },
        read: { p: 1, cls: "v-eq" }, three: send("read", "is-good"),
      },
    },
    {
      title: { vi: "Giữ ID xuyên suốt", en: "Propagate the identifier" }, kind: "recap",
      body: { vi: "Lọc r43 và đối chiếu. Khi gọi service khác, truyền context để tìm log liên quan thay vì suy theo thời gian.", en: "Filter r43 and compare. Propagate context to other services so related logs can be found without inferring from timestamps." },
      lines: [6], watch: { state: "Correlation" }, verdict: "ac", fit: "all",
      scene: {
        app: { cls: "is-active" }, ...lines(OUT, { cls: "is-good", delay: 300 }),
        jq: { text: "r43", sub: "2 → 7 ms", cls: "is-good", delay: 640 }, svc: { text: "r43", cls: "is-active", delay: 900 },
        read: { p: 1, cls: "v-eq" }, hop: draw("v-eq", 280), ctx: send("hop", "is-active", 500),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("app", { shape: shapes.server({ label: "logs.mjs", w: 160 }), x: -5.2, y: 1.8, shadow: true });
  const rows: [ms: number, event: string][] = [[0, "r42 request.start"], [2, "r43 request.start"], [4, "r42 db.done"], [7, "r43 request.end"], [9, "r42 request.end"]];
  rows.forEach(([ms, label], i) => scene.add(`l${i}`, { shape: shapes.lane({ w: 230, tagW: 56, title: `${ms} ms`, label }), x: 0, y: i * 1.7 }));
  scene.add("jq", { shape: shapes.entity({ icon: "filter", title: "JQ FILTER", label: "—", sub: "", w: 160 }), x: 5.2, y: 4.6, shadow: true });
  scene.add("svc", { shape: shapes.server({ title: "SERVICE", label: "requestId", w: 160 }), x: -5.2, y: 8, shadow: true });
  for (const [id, text] of [["w42", "r42"], ["w43", "r43"], ["f42", "r42"], ["three", "3 lines"], ["ctx", "r43"]])
    scene.add(id, { shape: shapes.packet({ text }), o: 0, at: 0.5 });
  scene.link("write", { from: "app", to: "l0", anchor: "center", arrow: true, bend: 0 });
  scene.link("read", { from: "l2", to: "jq", anchor: "center", arrow: true, bend: 0 });
  scene.link("hop", { from: "app", to: "svc", anchor: "center", arrow: true, bend: 0 });
}

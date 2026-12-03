import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Ghi log có cấu trúc", en: "Capture structured events" }, kind: "problem",
      body: { vi: "Mỗi dòng JSON chứa thời điểm, event và request ID. Request r42 bắt đầu ở 0 ms.", en: "Each JSON line has a timestamp, event, and request ID. Request r42 starts at 0 ms." },
      lines: [1], watch: { state: "r42 starts" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Hai request chạy xen kẽ", en: "Observe interleaved requests" }, kind: "concept",
      body: { vi: "r43 bắt đầu ở 2 ms trước khi r42 kết thúc. Dòng kề nhau có thể thuộc hai request khác nhau.", en: "r43 starts at 2 ms before r42 ends. Adjacent lines can belong to different requests." },
      lines: [2], watch: { state: "r43 starts" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Lọc theo request ID", en: "Filter by request ID" }, kind: "step",
      body: { vi: "Dùng <code>node logs.mjs &gt; requests.jsonl</code> rồi <code>jq -c 'select(.requestId==\"r42\")' requests.jsonl</code>.", en: "Use <code>node logs.mjs &gt; requests.jsonl</code> and then <code>jq -c 'select(.requestId==\"r42\")' requests.jsonl</code>." },
      lines: [4], watch: { state: "Filter r42" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Khôi phục trình tự", en: "Reconstruct the sequence" }, kind: "answer",
      body: { vi: "Lọc r42 còn start, db.done, end ở các mốc 0, 4 và 9 ms.", en: "Filtering r42 leaves start, db.done, and end at 0, 4, and 9 ms." },
      lines: [5], watch: { state: "0 → 4 → 9 ms" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Giữ ID xuyên suốt", en: "Propagate the identifier" }, kind: "recap",
      body: { vi: "Lọc r43 và đối chiếu. Khi gọi service khác, truyền context để tìm log liên quan thay vì suy theo thời gian.", en: "Filter r43 and compare. Propagate context to other services so related logs can be found without inferring from timestamps." },
      lines: [6], watch: { state: "Correlation" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "r42 starts", w: 116, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "r43 starts", w: 116, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Filter r42", w: 116, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "0 → 4 → 9 ms", w: 136, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Correlation", w: 126, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

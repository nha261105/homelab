import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "distributed-data", slug: "replica-lag",
  title: { vi: "Replica Lag sau khi ghi", en: "Replica lag" },
  added: "2026-11-29",
  summary: { vi: "Primary và Replica đều có trạng thái pending ở giây 0.", en: "Both primary and replica store pending at second 0." },
  level: "hard", minutes: 8, time: "Distributed Data", memory: "Replication Timeline",
  goal: { vi: "Đối chiếu <code>Replica paid</code>.", en: "Verify <code>Replica paid</code>." },
  codeLang: "TypeScript",
  code: [
    "const primary=[{at:0,status:\"pending\"},{at:1,status:\"paid\"}];",
    "function read(events: typeof primary, t: number) { return events.filter(e =&gt; e.at &lt;= t).at(-1)?.status; }",
    "const replica=[primary[0],{...primary[1],at:3}];",
    "for(const t of [0,1,3]) console.log(t,read(primary,t),read(replica,t));",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "PostgreSQL", name: "Log-Shipping Standby Servers", lv: "★☆☆", url: "https://www.postgresql.org/docs/current/warm-standby.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Bắt đầu đồng bộ", en: "Start in sync" }, kind: "problem",
      body: { vi: "Primary và Replica đều có trạng thái pending ở giây 0.", en: "Both primary and replica store pending at second 0." },
      lines: [1], watch: { state: "Initial pending" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Commit ở Primary", en: "Commit on the primary" }, kind: "concept",
      body: { vi: "Payment đổi trạng thái thành paid ở giây 1.", en: "Payment changes the state to paid on the primary at second 1." },
      lines: [2], watch: { state: "Primary paid" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đọc trong khoảng lag", en: "Read during replication lag" }, kind: "step",
      body: { vi: "Ở giây 1, Replica chưa áp dụng bản ghi mới và vẫn trả pending.", en: "At second 1 the replica has not applied the update and still returns pending." },
      lines: [3], watch: { state: "Replica pending" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Áp dụng log sau 2 giây", en: "Apply the update two seconds later" }, kind: "answer",
      body: { vi: "Ở giây 3, Replica bắt kịp và hai bên lại trả cùng kết quả.", en: "At second 3 the replica catches up and both return the same state." },
      lines: [3], watch: { state: "Replica paid" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Chọn đường đọc sau ghi", en: "Route read-after-write requests" }, kind: "recap",
      body: { vi: "Đổi thời điểm apply để thấy cửa sổ dữ liệu cũ. Với luồng xác nhận thanh toán, đọc Primary hoặc chờ Replica đạt mốc ghi.", en: "Change the apply time to see the stale window. A payment confirmation can read the primary or wait for a replica to reach the write position." },
      lines: [4], watch: { state: "Read routing" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Initial pending", w: 166, h: 38 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Primary paid", w: 136, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Replica pending", w: 166, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Replica paid", w: 136, h: 38 }), x: -1.58, y: 5.1, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Read routing", w: 136, h: 38 }), x: 1.58, y: 5.1, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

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
        primary: { text: "pending" }, replica: { text: "pending" },
        edgeCommit: { p: 0 }, edgeReplicate: { p: 0 }, edgeRead: { p: 0 },
        pay: { o: 0 }, caught: { o: 0 }, stale: { o: 0 }, readPrimary: { o: 0 }, readReplica: { o: 0 },
      },
    },
    {
      title: { vi: "Commit ở Primary", en: "Commit on the primary" }, kind: "concept",
      body: { vi: "Payment đổi trạng thái thành paid ở giây 1.", en: "Payment changes the state to paid on the primary at second 1." },
      lines: [2], watch: { state: "Primary paid" }, verdict: "run", fit: "all",
      scene: {
        primary: { text: "paid", cls: "is-active", delay: 280, dur: 280 }, replica: { text: "pending" },
        edgeCommit: { p: 1, from: { p: 0 }, dur: 280 }, edgeReplicate: { p: 0 }, edgeRead: { p: 0 },
        pay: { follow: "edgeCommit", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 280 },
        caught: { o: 0 }, stale: { o: 0 }, readPrimary: { o: 0 }, readReplica: { o: 0 },
      },
    },
    {
      title: { vi: "Đọc trong khoảng lag", en: "Read during replication lag" }, kind: "step",
      body: { vi: "Ở giây 1, Replica chưa áp dụng bản ghi mới và vẫn trả pending.", en: "At second 1 the replica has not applied the update and still returns pending." },
      lines: [3], watch: { state: "Replica pending" }, verdict: "run", fit: "all",
      scene: {
        primary: { text: "paid", cls: "is-good" }, replica: { text: "pending", cls: "is-warn" },
        edgeCommit: { p: 1 }, edgeReplicate: { p: 0 }, edgeRead: { p: 1, from: { p: 0 }, dur: 280 },
        pay: { o: 0 }, caught: { o: 0 },
        stale: { follow: "edgeRead", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-warn", dur: 280 },
        readPrimary: { o: 0 }, readReplica: { o: 0 },
      },
    },
    {
      title: { vi: "Áp dụng log sau 2 giây", en: "Apply the update two seconds later" }, kind: "answer",
      body: { vi: "Ở giây 3, Replica bắt kịp và hai bên lại trả cùng kết quả.", en: "At second 3 the replica catches up and both return the same state." },
      lines: [3], watch: { state: "Replica paid" }, verdict: "ac", fit: "all",
      scene: {
        primary: { text: "paid", cls: "is-good" }, replica: { text: "paid", cls: "is-good", delay: 640, dur: 280 },
        edgeCommit: { p: 1 }, edgeReplicate: { p: 1, from: { p: 0 }, dur: 280 }, edgeRead: { p: 1 },
        pay: { o: 0 }, stale: { o: 0 }, readPrimary: { o: 0 },
        caught: { follow: "edgeReplicate", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-good", dur: 280 },
        readReplica: { follow: "edgeRead", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-good", delay: 380, dur: 280 },
      },
    },
    {
      title: { vi: "Chọn đường đọc sau ghi", en: "Route read-after-write requests" }, kind: "recap",
      body: { vi: "Đổi thời điểm apply để thấy cửa sổ dữ liệu cũ. Với luồng xác nhận thanh toán, đọc Primary hoặc chờ Replica đạt mốc ghi.", en: "Change the apply time to see the stale window. A payment confirmation can read the primary or wait for a replica to reach the write position." },
      lines: [4], watch: { state: "Read routing" }, verdict: "ac", fit: "all",
      scene: {
        primary: { text: "paid", cls: "is-good" }, replica: { text: "paid", cls: "is-good" },
        edgeCommit: { p: 1 }, edgeReplicate: { p: 1 }, edgeRead: { p: 1 },
        pay: { o: 0 }, caught: { o: 0 }, stale: { o: 0 },
        readPrimary: { follow: "edgeCommit", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-active", dur: 280 },
        readReplica: { follow: "edgeRead", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-good", delay: 380, dur: 280 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ title: "CLIENT", label: "payment" }), x: 0, y: 7.5, shadow: true });
  scene.add("primary", { shape: shapes.db({ title: "PRIMARY", label: "pending", w: 136, h: 86 }), x: -2.7, y: 0, shadow: true });
  scene.add("replica", { shape: shapes.db({ title: "REPLICA", label: "pending", w: 136, h: 86 }), x: 2.7, y: 0, shadow: true });
  scene.link("edgeCommit", { from: "client", to: "primary", anchor: "center", arrow: true, bend: 0.08 });
  scene.link("edgeReplicate", { from: "primary", to: "replica", anchor: "center", arrow: true, bend: 0 });
  scene.link("edgeRead", { from: "replica", to: "client", anchor: "center", arrow: true, bend: 0.08 });
  scene.add("pay", { shape: shapes.packet({ text: "pay" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("caught", { shape: shapes.packet({ text: "paid" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("stale", { shape: shapes.packet({ text: "pending" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("readPrimary", { shape: shapes.packet({ text: "read" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("readReplica", { shape: shapes.packet({ text: "paid" }), x: 0, y: 0, o: 0, at: 0.5 });
}

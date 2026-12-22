import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "transactions", slug: "snapshot-isolation",
  title: { vi: "Isolation Level: mỗi lần đọc thấy gì?", en: "What does each read see?" },
  added: "2026-11-29",
  summary: { vi: "Dùng DB lab riêng và mở hai session A, B. Tồn kho ban đầu là 5.", en: "Use a dedicated lab database and open sessions A and B. Initial stock is 5." },
  level: "medium", minutes: 8, time: "PostgreSQL", memory: "Two psql sessions",
  goal: { vi: "Đối chiếu <code>A still 5</code>.", en: "Verify <code>A still 5</code>." },
  codeLang: "SQL",
  code: [
    "CREATE TABLE stock(qty int);",
    "INSERT INTO stock VALUES (5);",
    "-- A",
    "BEGIN ISOLATION LEVEL REPEATABLE READ;",
    "SELECT qty FROM stock;",
    "-- B (autocommit)",
    "UPDATE stock SET qty=4;",
    "-- A",
    "SELECT qty FROM stock;",
    "COMMIT;",
    "SELECT qty FROM stock;",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "PostgreSQL", name: "Transaction Isolation", lv: "★☆☆", url: "https://www.postgresql.org/docs/current/transaction-iso.html" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang đọc", en: "reading" } },
    { cls: "wa", label: { vi: "snapshot cũ", en: "older snapshot" } },
    { cls: "ac", label: { vi: "đã commit", en: "committed" } },
  ],
  entrance: ["a", "db", "b"],
  steps: [
    {
      title: { vi: "Chuẩn bị hai session", en: "Set up two sessions" }, kind: "problem",
      body: { vi: "Dùng DB lab riêng và mở hai session A, B. Tồn kho ban đầu là 5.", en: "Use a dedicated lab database and open sessions A and B. Initial stock is 5." },
      lines: [1, 2], watch: { state: "qty 5" }, verdict: "run", fit: "all",
      scene: {
        a: { sub: "idle" },
        b: { sub: "idle" },
        db: { text: "stock", sub: "qty 5 · version v1" },
      },
    },
    {
      title: { vi: "Chốt Snapshot lần đầu", en: "Establish the snapshot" }, kind: "concept",
      body: { vi: "A bắt đầu REPEATABLE READ, SELECT đầu thấy 5 và thiết lập Snapshot.", en: "A starts REPEATABLE READ. Its first SELECT sees 5 and establishes the snapshot." },
      lines: [3, 4, 5], watch: { state: "A reads 5" }, verdict: "run", fit: "all",
      scene: {
        a: { cls: "is-active", sub: "snapshot v1: 5" },
        b: { sub: "idle" },
        db: { cls: "is-active", text: "stock", sub: "qty 5 · version v1" },
        firstSelect: { follow: "a2db", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 },
        firstRead: { follow: "db2a", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 380, dur: 300 },
        a2db: { p: 1, from: { p: 0 }, dur: 280 },
        db2a: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "v-eq" },
      },
    },
    {
      title: { vi: "Commit ở session B", en: "Commit in session B" }, kind: "step",
      body: { vi: "B UPDATE ở autocommit. Trạng thái đã commit chuyển sang 4.", en: "B updates in autocommit. The committed stock changes to 4." },
      lines: [6, 7], watch: { state: "B writes 4" }, verdict: "run", fit: "all",
      scene: {
        a: { cls: "is-active", sub: "snapshot v1: 5" },
        b: { cls: "is-active", sub: "autocommit" },
        db: { cls: "is-good", text: "stock", sub: "v1=5 · v2=4 committed" },
        bUpdate: { follow: "b2db", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 },
        bCommit: { follow: "db2b", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 380, dur: 300, cls: "is-good" },
        b2db: { p: 1, from: { p: 0 }, dur: 280 },
        db2b: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "v-eq" },
      },
    },
    {
      title: { vi: "Đọc lại bằng Snapshot cũ", en: "Read the same snapshot" }, kind: "answer",
      body: { vi: "SELECT tiếp theo của A vẫn thấy 5. Sau COMMIT, lượt đọc mới thấy 4.", en: "A's next SELECT still sees 5. After COMMIT, a fresh read sees 4." },
      lines: [8, 9, 10, 11], watch: { state: "A still 5" }, verdict: "ac", fit: "all",
      scene: {
        a: { cls: "is-warn", sub: "snapshot v1: 5" },
        b: { sub: "autocommit" },
        db: { text: "stock", sub: "current 4 · v1 retained" },
        again: { follow: "a2db", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 },
        oldRead: { follow: "db2a", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 380, dur: 300, cls: "is-warn" },
        a2db: { p: 1, from: { p: 0 }, dur: 280 },
        db2a: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "v-lt" },
      },
    },
    {
      title: { vi: "Kiểm tra Isolation khác", en: "Compare the other level" }, kind: "recap",
      body: { vi: "Đặt qty về 5 rồi lặp lại với READ COMMITTED. Khi B commit, SELECT thứ hai của A thấy 4.", en: "Reset qty to 5 and repeat with READ COMMITTED. Once B commits, A's second SELECT sees 4." },
      lines: [4, 9], watch: { state: "Read Committed" }, verdict: "ac", fit: "all",
      scene: {
        a: { cls: "is-good", sub: "READ COMMITTED" },
        b: { cls: "is-active", sub: "autocommit" },
        db: { cls: "is-good", text: "stock", sub: "repeat: v1=5 · v2=4" },
        retryUpdate: { follow: "b2db", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 },
        retryCommit: { follow: "db2b", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 380, dur: 300, cls: "is-good" },
        latestSelect: { follow: "a2db", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, delay: 650, dur: 300 },
        latestRead: { follow: "db2a", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 1030, dur: 300, cls: "is-good" },
        b2db: { p: 1, from: { p: 0 }, dur: 280 },
        db2b: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "v-eq" },
        a2db: { p: 1, from: { p: 0 }, delay: 650, dur: 280 },
        db2a: { p: 1, from: { p: 0 }, delay: 930, dur: 280, cls: "v-eq" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("a", { shape: shapes.entity({ icon: "terminal", title: "SESSION", label: "A", sub: "idle", w: 126 }), x: -4.5, y: 2.5, shadow: true });
  scene.add("db", { shape: shapes.db({ title: "POSTGRES", label: "stock", sub: "qty 5 · version v1", w: 168 }), x: 0, y: 2.5, shadow: true });
  scene.add("b", { shape: shapes.entity({ icon: "terminal", title: "SESSION", label: "B", sub: "idle", w: 126 }), x: 4.5, y: 2.5, shadow: true });
  scene.add("firstSelect", { shape: shapes.packet({ text: "SELECT" }), x: -4.5, y: 2.5, o: 0 });
  scene.add("firstRead", { shape: shapes.packet({ text: "qty=5" }), x: 0, y: 2.5, o: 0 });
  scene.add("bUpdate", { shape: shapes.packet({ text: "UPDATE 4" }), x: 4.5, y: 2.5, o: 0 });
  scene.add("bCommit", { shape: shapes.packet({ text: "COMMIT v2" }), x: 0, y: 2.5, o: 0 });
  scene.add("again", { shape: shapes.packet({ text: "SELECT" }), x: -4.5, y: 2.5, o: 0 });
  scene.add("oldRead", { shape: shapes.packet({ text: "qty=5" }), x: 0, y: 2.5, o: 0 });
  scene.add("retryUpdate", { shape: shapes.packet({ text: "UPDATE 4" }), x: 4.5, y: 2.5, o: 0 });
  scene.add("retryCommit", { shape: shapes.packet({ text: "COMMIT v2" }), x: 0, y: 2.5, o: 0 });
  scene.add("latestSelect", { shape: shapes.packet({ text: "SELECT" }), x: -4.5, y: 2.5, o: 0 });
  scene.add("latestRead", { shape: shapes.packet({ text: "qty=4" }), x: 0, y: 2.5, o: 0 });
  scene.link("a2db", { from: "a", to: "db", anchor: "center", arrow: true, bend: 0 });
  scene.link("db2a", { from: "db", to: "a", anchor: "center", arrow: true, bend: 0 });
  scene.link("b2db", { from: "b", to: "db", anchor: "center", arrow: true, bend: 0 });
  scene.link("db2b", { from: "db", to: "b", anchor: "center", arrow: true, bend: 0 });
}

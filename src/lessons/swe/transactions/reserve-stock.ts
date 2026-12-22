import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "transactions", slug: "reserve-stock",
  title: { vi: "Concurrent Update khi hai đơn tranh món cuối", en: "Reserving the last item" },
  added: "2026-11-29",
  summary: { vi: "Hai Client mua sản phẩm 42 còn một món trên PostgreSQL mặc định READ COMMITTED.", en: "Two clients buy product 42 with one item left. PostgreSQL uses the default READ COMMITTED." },
  level: "medium", minutes: 8, time: "PostgreSQL", memory: "Concurrent UPDATE",
  goal: { vi: "Đối chiếu <code>UPDATE 0</code>.", en: "Verify <code>UPDATE 0</code>." },
  codeLang: "SQL",
  code: [
    "CREATE TABLE inventory(id int PRIMARY KEY,qty int NOT NULL);",
    "INSERT INTO inventory VALUES (42,1);",
    "-- A",
    "BEGIN;",
    "UPDATE inventory SET qty=qty-1 WHERE id=42 AND qty&gt;0 RETURNING qty;",
    "-- B: run while A holds the lock",
    "UPDATE inventory SET qty=qty-1 WHERE id=42 AND qty&gt;0 RETURNING qty;",
    "-- A",
    "COMMIT;",
    "-- B",
    "SELECT qty FROM inventory WHERE id=42;",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "PostgreSQL", name: "Explicit Locking", lv: "★☆☆", url: "https://www.postgresql.org/docs/current/explicit-locking.html" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang chạy", en: "active" } },
    { cls: "wa", label: { vi: "đang chờ / hết hàng", en: "waiting / out of stock" } },
    { cls: "ac", label: { vi: "đã giữ hàng", en: "reserved" } },
  ],
  entrance: ["a", "db", "b"],
  steps: [
    {
      title: { vi: "Hai lượt mua một món", en: "Two buyers, one item" }, kind: "problem",
      body: { vi: "Hai Client mua sản phẩm 42 còn một món trên PostgreSQL mặc định READ COMMITTED.", en: "Two clients buy product 42 with one item left. PostgreSQL uses the default READ COMMITTED." },
      lines: [1, 2], watch: { state: "qty 1" }, verdict: "run", fit: "all",
      scene: {
        db: { text: "inventory", sub: "id 42 · qty 1" },
      },
    },
    {
      title: { vi: "Gộp điều kiện với ghi", en: "Combine the check and write" }, kind: "concept",
      body: { vi: "UPDATE giảm khi <code>qty &gt; 0</code>. A cập nhật dòng và giữ lock đến COMMIT.", en: "UPDATE decrements when <code>qty &gt; 0</code>. A updates the row and holds its lock until COMMIT." },
      lines: [4, 5], watch: { state: "Conditional SQL" }, verdict: "run", fit: "all",
      scene: {
        a: { cls: "is-active" },
        db: { cls: "is-active", text: "inventory", sub: "id 42 · qty 0 · lock A" },
        aUpdate: { follow: "a2db", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 },
        aReturn: { follow: "db2a", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 380, dur: 300, cls: "is-good" },
        a2db: { p: 1, from: { p: 0 }, dur: 280 },
        db2a: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "v-eq" },
      },
    },
    {
      title: { vi: "B đợi cùng dòng", en: "B waits on the row" }, kind: "step",
      body: { vi: "Chạy UPDATE của B khi A giữ lock. B phải chờ để ghi vào cùng dòng.", en: "Run B's UPDATE while A holds the lock. B has to wait to write that row." },
      lines: [6, 7], watch: { state: "B waits" }, verdict: "run", fit: "all",
      scene: {
        b: { cls: "is-warn" },
        db: { cls: "is-active", text: "inventory", sub: "id 42 · qty 0 · lock A" },
        bUpdate: { follow: "b2db", at: 0.5, from: { at: 0.5, o: 0 }, o: 1, cls: "is-warn" },
        a2db: { p: 1 },
        db2a: { p: 1, cls: "v-eq" },
        b2db: { p: 1, from: { p: 0 }, dur: 280 },
      },
    },
    {
      title: { vi: "PostgreSQL kiểm tra lại", en: "PostgreSQL rechecks the predicate" }, kind: "answer",
      body: { vi: "Sau COMMIT ở A, điều kiện được xét lại trên qty 0. B ghi 0 dòng.", en: "After A commits, the predicate is rechecked against quantity 0. B updates zero rows." },
      lines: [7, 9], watch: { state: "UPDATE 0" }, verdict: "ac", fit: "all",
      scene: {
        a: { cls: "is-good" },
        b: { cls: "is-warn" },
        db: { cls: "is-active", text: "inventory", sub: "id 42 · qty 0 committed" },
        commit: { follow: "a2db", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300, cls: "is-good" },
        bResult: { follow: "db2b", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 380, dur: 300, cls: "is-warn" },
        a2db: { p: 1, from: { p: 0 }, dur: 280 },
        db2b: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "v-lt" },
      },
    },
    {
      title: { vi: "Đọc kết quả đặt hàng", en: "Interpret the reservation" }, kind: "recap",
      body: { vi: "Dùng RETURNING hoặc số dòng đổi để phân biệt Thành công và Hết hàng. Chỉ xác nhận sau COMMIT.", en: "Use RETURNING or affected rows to distinguish success and out of stock. Confirm only after COMMIT." },
      lines: [5, 7, 11], watch: { state: "Stock 0" }, verdict: "ac", fit: "all",
      scene: {
        a: { cls: "is-good" },
        b: { cls: "is-warn" },
        db: { cls: "is-good", text: "inventory", sub: "id 42 · qty 0" },
        aReturn: { follow: "db2a", at: 0.55, o: 1, cls: "is-good" },
        bResult: { follow: "db2b", at: 0.55, o: 1, cls: "is-warn" },
        db2a: { p: 1, cls: "v-eq" },
        db2b: { p: 1, cls: "v-lt" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("a", { shape: shapes.entity({ icon: "terminal", title: "SESSION", label: "A", w: 126 }), x: -4.5, y: 2.5, shadow: true });
  scene.add("db", { shape: shapes.db({ title: "POSTGRES", label: "inventory", sub: "id 42 · qty 1", w: 168 }), x: 0, y: 2.5, shadow: true });
  scene.add("b", { shape: shapes.entity({ icon: "terminal", title: "SESSION", label: "B", w: 126 }), x: 4.5, y: 2.5, shadow: true });
  scene.add("aUpdate", { shape: shapes.packet({ text: "UPDATE" }), x: -4.5, y: 2.5, o: 0 });
  scene.add("aReturn", { shape: shapes.packet({ text: "RETURN 0" }), x: 0, y: 2.5, o: 0 });
  scene.add("bUpdate", { shape: shapes.packet({ text: "UPDATE" }), x: 4.5, y: 2.5, o: 0 });
  scene.add("commit", { shape: shapes.packet({ text: "COMMIT" }), x: -4.5, y: 2.5, o: 0 });
  scene.add("bResult", { shape: shapes.packet({ text: "UPDATE 0" }), x: 0, y: 2.5, o: 0 });
  scene.link("a2db", { from: "a", to: "db", anchor: "center", arrow: true, bend: 0 });
  scene.link("db2a", { from: "db", to: "a", anchor: "center", arrow: true, bend: 0 });
  scene.link("b2db", { from: "b", to: "db", anchor: "center", arrow: true, bend: 0 });
  scene.link("db2b", { from: "db", to: "b", anchor: "center", arrow: true, bend: 0 });
}

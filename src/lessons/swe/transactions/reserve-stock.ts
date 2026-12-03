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
  steps: [
    {
      title: { vi: "Hai lượt mua một món", en: "Two buyers, one item" }, kind: "problem",
      body: { vi: "Hai Client mua sản phẩm 42 còn một món trên PostgreSQL mặc định READ COMMITTED.", en: "Two clients buy product 42 with one item left. PostgreSQL uses the default READ COMMITTED." },
      lines: [1, 2], watch: { state: "qty 1" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Gộp điều kiện với ghi", en: "Combine the check and write" }, kind: "concept",
      body: { vi: "UPDATE giảm khi <code>qty &gt; 0</code>. A cập nhật dòng và giữ lock đến COMMIT.", en: "UPDATE decrements when <code>qty &gt; 0</code>. A updates the row and holds its lock until COMMIT." },
      lines: [4, 5], watch: { state: "Conditional SQL" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "B đợi cùng dòng", en: "B waits on the row" }, kind: "step",
      body: { vi: "Chạy UPDATE của B khi A giữ lock. B phải chờ để ghi vào cùng dòng.", en: "Run B's UPDATE while A holds the lock. B has to wait to write that row." },
      lines: [6, 7], watch: { state: "B waits" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "PostgreSQL kiểm tra lại", en: "PostgreSQL rechecks the predicate" }, kind: "answer",
      body: { vi: "Sau COMMIT ở A, điều kiện được xét lại trên qty 0. B ghi 0 dòng.", en: "After A commits, the predicate is rechecked against quantity 0. B updates zero rows." },
      lines: [7, 9], watch: { state: "UPDATE 0" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đọc kết quả đặt hàng", en: "Interpret the reservation" }, kind: "recap",
      body: { vi: "Dùng RETURNING hoặc số dòng đổi để phân biệt Thành công và Hết hàng. Chỉ xác nhận sau COMMIT.", en: "Use RETURNING or affected rows to distinguish success and out of stock. Confirm only after COMMIT." },
      lines: [5, 7, 11], watch: { state: "Stock 0" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "qty 1", w: 66, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Conditional SQL", w: 166, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "B waits", w: 86, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "UPDATE 0", w: 96, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Stock 0", w: 86, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

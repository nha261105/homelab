import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "transactions", slug: "commit-and-rollback",
  title: { vi: "Commit và Rollback", en: "Commit and rollback" },
  added: "2026-11-29",
  summary: { vi: "Đơn và dòng hàng là một thay đổi nghiệp vụ, cần cùng một transaction.", en: "The order and its line item are one domain operation and share a transaction." },
  level: "medium", minutes: 8, time: "PostgreSQL", memory: "Transaction",
  goal: { vi: "Đối chiếu <code>0 orders</code>.", en: "Verify <code>0 orders</code>." },
  codeLang: "SQL",
  code: [
    "CREATE TEMP TABLE orders(id int PRIMARY KEY);",
    "CREATE TEMP TABLE items(id int REFERENCES orders(id), qty int CHECK(qty&gt;0));",
    "BEGIN;",
    "INSERT INTO orders VALUES (42);",
    "INSERT INTO items VALUES (42,0);",
    "ROLLBACK;",
    "SELECT count(*) FROM orders;",
    "BEGIN;",
    "INSERT INTO orders VALUES (42);",
    "INSERT INTO items VALUES (42,2);",
    "COMMIT;",
    "SELECT count(*) FROM orders;",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "PostgreSQL", name: "Transaction Isolation", lv: "★☆☆", url: "https://www.postgresql.org/docs/current/transaction-iso.html" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang chạy", en: "active" } },
    { cls: "wa", label: { vi: "transaction lỗi", en: "failed transaction" } },
    { cls: "ac", label: { vi: "đã commit", en: "committed" } },
  ],
  entrance: ["session", "db"],
  steps: [
    {
      title: { vi: "Gom hai thao tác ghi", en: "Group both writes" }, kind: "problem",
      body: { vi: "Đơn và dòng hàng là một thay đổi nghiệp vụ, cần cùng một transaction.", en: "The order and its line item are one domain operation and share a transaction." },
      lines: [1, 2, 3], watch: { state: "BEGIN" }, verdict: "run", fit: "all",
      scene: {
        db: { text: "orders / items", sub: "0 rows / 0 rows" },
        session: { cls: "is-active" },
        begin: { follow: "write", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300 },
        write: { p: 1, from: { p: 0 }, dur: 280 },
      },
    },
    {
      title: { vi: "Ghi đơn trước", en: "Write the order first" }, kind: "concept",
      body: { vi: "INSERT đơn 42 chạy thành công, dữ liệu vẫn chưa commit.", en: "The insert for order 42 succeeds, and the data remains uncommitted." },
      lines: [4], watch: { state: "Insert order" }, verdict: "run", fit: "all",
      scene: {
        db: { text: "orders / items", sub: "order 42 pending" },
        session: { cls: "is-active" },
        order: { follow: "write", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300 },
        write: { p: 1, from: { p: 0 }, dur: 280 },
      },
    },
    {
      title: { vi: "Dòng hàng gây lỗi", en: "The item insert fails" }, kind: "step",
      body: { vi: "Qty 0 vi phạm CHECK và PostgreSQL đánh dấu transaction lỗi.", en: "Quantity 0 violates the check constraint and PostgreSQL marks the transaction failed." },
      lines: [5], watch: { state: "CHECK fails" }, verdict: "run", fit: "all",
      scene: {
        db: { cls: "is-bad", text: "orders / items", sub: "qty 0 · tx aborted" },
        session: { cls: "is-active" },
        badQty: { follow: "write", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 },
        check: { follow: "read", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 380, dur: 300, cls: "is-bad" },
        write: { p: 1 },
        read: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "v-lt" },
      },
    },
    {
      title: { vi: "Quay lui cả thao tác", en: "Roll back the operation" }, kind: "answer",
      body: { vi: "ROLLBACK bỏ cả lượt ghi đơn vừa chạy. Query sau đó thấy 0 đơn.", en: "ROLLBACK discards the order write as well. The next query sees zero orders." },
      lines: [6, 7], watch: { state: "0 orders" }, verdict: "ac", fit: "all",
      scene: {
        db: { cls: "is-good", text: "orders / items", sub: "0 rows / 0 rows" },
        session: { cls: "is-active" },
        rollback: { follow: "write", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 },
        empty: { follow: "read", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 380, dur: 300, cls: "is-good" },
        write: { p: 1, from: { p: 0 }, dur: 280 },
        read: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "v-eq" },
      },
    },
    {
      title: { vi: "Đối chiếu ca Commit", en: "Compare the committed case" }, kind: "recap",
      body: { vi: "Chạy từng câu trong psql. Với qty 2, COMMIT giữ cả hai bản ghi và bảng đơn có 1 dòng.", en: "Run each statement in psql. With quantity 2, COMMIT keeps both records and the orders table has one row." },
      lines: [8, 9, 10, 11, 12], watch: { state: "1 order" }, verdict: "ac", fit: "all",
      scene: {
        db: { cls: "is-good", text: "orders / items", sub: "1 order · qty 2 · COMMIT" },
        session: { cls: "is-good" },
        commit: { follow: "write", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300, cls: "is-good" },
        write: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("session", { shape: shapes.entity({ icon: "terminal", title: "SESSION", label: "psql A", w: 126 }), x: -2.5, y: 2.5, shadow: true });
  scene.add("db", { shape: shapes.db({ title: "POSTGRES", label: "orders / items", sub: "0 rows / 0 rows", w: 168 }), x: 2.5, y: 2.5, shadow: true });
  scene.add("begin", { shape: shapes.packet({ text: "BEGIN" }), x: -2.5, y: 2.5, o: 0 });
  scene.add("order", { shape: shapes.packet({ text: "INSERT 42" }), x: -2.5, y: 2.5, o: 0 });
  scene.add("badQty", { shape: shapes.packet({ text: "qty=0" }), x: -2.5, y: 2.5, o: 0 });
  scene.add("check", { shape: shapes.packet({ text: "CHECK" }), x: 2.5, y: 2.5, o: 0 });
  scene.add("rollback", { shape: shapes.packet({ text: "ROLLBACK" }), x: -2.5, y: 2.5, o: 0 });
  scene.add("empty", { shape: shapes.packet({ text: "count=0" }), x: 2.5, y: 2.5, o: 0 });
  scene.add("commit", { shape: shapes.packet({ text: "COMMIT" }), x: -2.5, y: 2.5, o: 0 });
  scene.link("write", { from: "session", to: "db", anchor: "center", arrow: true, bend: 0 });
  scene.link("read", { from: "db", to: "session", anchor: "center", arrow: true, bend: 0 });
}

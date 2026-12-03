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
  steps: [
    {
      title: { vi: "Gom hai thao tác ghi", en: "Group both writes" }, kind: "problem",
      body: { vi: "Đơn và dòng hàng là một thay đổi nghiệp vụ, cần cùng một transaction.", en: "The order and its line item are one domain operation and share a transaction." },
      lines: [1, 2, 3], watch: { state: "BEGIN" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Ghi đơn trước", en: "Write the order first" }, kind: "concept",
      body: { vi: "INSERT đơn 42 chạy thành công, dữ liệu vẫn chưa commit.", en: "The insert for order 42 succeeds, and the data remains uncommitted." },
      lines: [4], watch: { state: "Insert order" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Dòng hàng gây lỗi", en: "The item insert fails" }, kind: "step",
      body: { vi: "Qty 0 vi phạm CHECK và PostgreSQL đánh dấu transaction lỗi.", en: "Quantity 0 violates the check constraint and PostgreSQL marks the transaction failed." },
      lines: [5], watch: { state: "CHECK fails" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Quay lui cả thao tác", en: "Roll back the operation" }, kind: "answer",
      body: { vi: "ROLLBACK bỏ cả lượt ghi đơn vừa chạy. Query sau đó thấy 0 đơn.", en: "ROLLBACK discards the order write as well. The next query sees zero orders." },
      lines: [6, 7], watch: { state: "0 orders" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đối chiếu ca Commit", en: "Compare the committed case" }, kind: "recap",
      body: { vi: "Chạy từng câu trong psql. Với qty 2, COMMIT giữ cả hai bản ghi và bảng đơn có 1 dòng.", en: "Run each statement in psql. With quantity 2, COMMIT keeps both records and the orders table has one row." },
      lines: [8, 9, 10, 11, 12], watch: { state: "1 order" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "BEGIN", w: 66, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Insert order", w: 136, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "CHECK fails", w: 126, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "0 orders", w: 96, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "1 order", w: 86, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

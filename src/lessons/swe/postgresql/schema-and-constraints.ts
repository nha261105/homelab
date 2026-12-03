import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "postgresql", slug: "schema-and-constraints",
  title: { vi: "Schema và Constraint", en: "Tables and constraints" },
  added: "2026-11-29",
  summary: { vi: "Dòng hàng giữ ID của đơn, còn bảng đơn dùng Primary Key để xác định từng đơn.", en: "Items store the order ID, while the orders table uses a primary key to identify each order." },
  level: "medium", minutes: 8, time: "PostgreSQL", memory: "DDL",
  goal: { vi: "Đối chiếu <code>(42, 2)</code>.", en: "Verify <code>(42, 2)</code>." },
  codeLang: "SQL",
  code: [
    "CREATE TEMP TABLE orders(id int PRIMARY KEY);",
    "CREATE TEMP TABLE order_items(",
    "  order_id int NOT NULL REFERENCES orders(id),",
    "  qty int NOT NULL CHECK (qty &gt; 0)",
    ");",
    "INSERT INTO orders VALUES (42);",
    "INSERT INTO order_items VALUES (42, 2);",
    "INSERT INTO order_items VALUES (99, 2);",
    "INSERT INTO order_items VALUES (42, 0);",
    "TABLE order_items;",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "PostgreSQL", name: "Constraints", lv: "★☆☆", url: "https://www.postgresql.org/docs/current/ddl-constraints.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Tạo bảng đơn", en: "Create the orders table" }, kind: "problem",
      body: { vi: "Dòng hàng giữ ID của đơn, còn bảng đơn dùng Primary Key để xác định từng đơn.", en: "Items store the order ID, while the orders table uses a primary key to identify each order." },
      lines: [1, 6], watch: { state: "orders #42" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Ràng buộc đơn cha", en: "Require a parent order" }, kind: "concept",
      body: { vi: "Foreign Key yêu cầu đơn 99 tồn tại trước khi ghi dòng hàng của nó.", en: "The foreign key requires order 99 to exist before an item can reference it." },
      lines: [2, 3, 8], watch: { state: "Foreign Key" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Chặn số lượng sai", en: "Reject invalid quantities" }, kind: "step",
      body: { vi: "CHECK yêu cầu qty dương. Dòng (42, 0) thất bại dù đơn 42 có thật.", en: "CHECK requires a positive qty. The row (42, 0) fails even though order 42 exists." },
      lines: [4, 9], watch: { state: "qty > 0" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Kiểm tra dòng còn lại", en: "Inspect the retained row" }, kind: "answer",
      body: { vi: "Chạy từng lệnh trong psql ở autocommit. Hai INSERT sai báo lỗi và bảng giữ đúng dòng (42, 2).", en: "Run each statement in psql in autocommit mode. Two inserts report errors, and the table retains only (42, 2)." },
      lines: [7, 10], watch: { state: "(42, 2)" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Xác định nơi thực thi", en: "Identify the enforcement layer" }, kind: "recap",
      body: { vi: "Thử ghi từ Client khác. Cùng Constraint vẫn chạy vì quy tắc nằm tại DB.", en: "Try the same write from another client. The constraint still applies because it lives in the database." },
      lines: [2, 3, 4], watch: { state: "Database guard" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "orders #42", w: 116, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Foreign Key", w: 126, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "qty > 0", w: 86, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "(42, 2)", w: 86, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Database guard", w: 156, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

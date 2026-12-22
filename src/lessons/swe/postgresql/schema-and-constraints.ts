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
        client: { text: "psql", cls: "is-active" }, engine: { cls: "is-active" },
        items: { text: "empty", cls: "" }, orders: { cls: "is-active" }, checkRule: { cls: "" },
        request: { p: 1, cls: "" }, insert: { p: 1, cls: "" }, defineOrder: { p: 1, cls: "" },
        fkProbe: { p: 1, cls: "" }, fkReply: { p: 1, cls: "" },
        ddl: { follow: "request", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, dur: 300 },
        id: { follow: "defineOrder", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, delay: 280, dur: 300 },
        invalidRef: { o: 0 }, ref: { o: 0 }, missing: { o: 0 }, zero: { o: 0 }, row: { o: 0 }, other: { o: 0 },
      },
    },
    {
      title: { vi: "Ràng buộc đơn cha", en: "Require a parent order" }, kind: "concept",
      body: { vi: "Foreign Key yêu cầu đơn 99 tồn tại trước khi ghi dòng hàng của nó.", en: "The foreign key requires order 99 to exist before an item can reference it." },
      lines: [2, 3, 8], watch: { state: "Foreign Key" }, verdict: "run", fit: "all",
      scene: {
        client: { text: "psql", cls: "is-active" }, engine: { cls: "is-active" },
        items: { text: "empty", cls: "is-warn" }, orders: { cls: "is-good" }, checkRule: { cls: "" },
        request: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" }, insert: { p: 1, cls: "" },
        defineOrder: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" },
        fkProbe: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "" },
        fkReply: { p: 1, from: { p: 0 }, delay: 640, dur: 280, cls: "" },
        ddl: { o: 0 }, id: { o: 0 },
        invalidRef: { follow: "insert", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, delay: 280, dur: 300 },
        ref: { follow: "fkProbe", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, delay: 280, dur: 300 },
        missing: { cls: "is-bad", follow: "fkReply", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, delay: 640, dur: 300 },
        zero: { o: 0 }, row: { o: 0 }, other: { o: 0 },
      },
    },
    {
      title: { vi: "Chặn số lượng sai", en: "Reject invalid quantities" }, kind: "step",
      body: { vi: "CHECK yêu cầu qty dương. Dòng (42, 0) thất bại dù đơn 42 có thật.", en: "CHECK requires a positive qty. The row (42, 0) fails even though order 42 exists." },
      lines: [4, 9], watch: { state: "qty > 0" }, verdict: "run", fit: "all",
      scene: {
        client: { text: "psql", cls: "is-active" }, engine: { cls: "is-active" },
        items: { text: "empty", cls: "is-warn" }, orders: { cls: "is-good" }, checkRule: { cls: "is-active" },
        request: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" }, insert: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "v-lt" },
        defineOrder: { p: 1, cls: "" }, fkProbe: { p: 1, cls: "" }, fkReply: { p: 1, cls: "" },
        ddl: { o: 0 }, id: { o: 0 }, invalidRef: { o: 0 }, ref: { o: 0 }, missing: { o: 0 },
        zero: { follow: "insert", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, delay: 280, dur: 300 }, row: { o: 0 }, other: { o: 0 },
      },
    },
    {
      title: { vi: "Kiểm tra dòng còn lại", en: "Inspect the retained row" }, kind: "answer",
      body: { vi: "Chạy từng lệnh trong psql ở autocommit. Hai INSERT sai báo lỗi và bảng giữ đúng dòng (42, 2).", en: "Run each statement in psql in autocommit mode. Two inserts report errors, and the table retains only (42, 2)." },
      lines: [7, 10], watch: { state: "(42, 2)" }, verdict: "ac", fit: "all",
      scene: {
        client: { text: "psql", cls: "is-active" }, engine: { cls: "is-active" },
        items: { text: "(42, 2)", cls: "is-good" }, orders: { cls: "is-good" }, checkRule: { cls: "is-good" },
        request: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" }, insert: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "v-eq" },
        defineOrder: { p: 1, cls: "" }, fkProbe: { p: 1, cls: "" }, fkReply: { p: 1, cls: "" },
        ddl: { o: 0 }, id: { o: 0 }, invalidRef: { o: 0 }, ref: { o: 0 }, missing: { o: 0 }, zero: { o: 0 },
        row: { follow: "insert", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, delay: 280, dur: 300 }, other: { o: 0 },
      },
    },
    {
      title: { vi: "Xác định nơi thực thi", en: "Identify the enforcement layer" }, kind: "recap",
      body: { vi: "Thử ghi từ Client khác. Cùng Constraint vẫn chạy vì quy tắc nằm tại DB.", en: "Try the same write from another client. The constraint still applies because it lives in the database." },
      lines: [2, 3, 4], watch: { state: "Database guard" }, verdict: "ac", fit: "all",
      scene: {
        client: { text: "other psql", cls: "is-active" }, engine: { cls: "is-active" },
        items: { text: "(42, 2)", cls: "is-good" }, orders: { cls: "is-good" }, checkRule: { cls: "is-active" },
        request: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" }, insert: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "v-eq" },
        defineOrder: { p: 1, cls: "" }, fkProbe: { p: 1, cls: "" }, fkReply: { p: 1, cls: "" },
        ddl: { o: 0 }, id: { o: 0 }, invalidRef: { o: 0 }, ref: { o: 0 }, missing: { o: 0 }, zero: { o: 0 },
        other: { follow: "request", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, dur: 300 },
        row: { follow: "insert", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, delay: 280, dur: 300 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ w: 140, label: "psql" }), x: -4.55, y: 0, shadow: true });
  scene.add("engine", { shape: shapes.entity({ icon: "cpu", title: "POSTGRES", label: "constraints", w: 170 }), x: 0, y: 0, shadow: true });
  scene.add("items", { shape: shapes.db({ title: "ORDER_ITEMS", label: "empty", w: 136 }), x: 4.55, y: 0, shadow: true });
  scene.add("orders", { shape: shapes.db({ title: "ORDERS", label: "id 42", w: 136 }), x: 4.55, y: 7.1, shadow: true });
  scene.add("checkRule", { shape: shapes.pill({ text: "qty > 0" }), x: 4.55, y: -3.2 });
  scene.add("ddl", { shape: shapes.packet({ text: "DDL" }), x: -4.55, y: 0, o: 0, at: 0.5 });
  scene.add("id", { shape: shapes.packet({ text: "42" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("invalidRef", { shape: shapes.packet({ text: "99,2" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("ref", { shape: shapes.packet({ text: "99" }), x: 4.55, y: 0, o: 0, at: 0.5 });
  scene.add("missing", { shape: shapes.packet({ text: "missing" }), x: 4.55, y: 7.1, o: 0, at: 0.5 });
  scene.add("zero", { shape: shapes.packet({ text: "42,0" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("row", { shape: shapes.packet({ text: "42,2" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("other", { shape: shapes.packet({ text: "INSERT" }), x: -4.55, y: 0, o: 0, at: 0.5 });
  scene.link("request", { from: "client", to: "engine", anchor: "center", arrow: true, bend: 0 });
  scene.link("insert", { from: "engine", to: "items", anchor: "center", arrow: true, bend: 0 });
  scene.link("defineOrder", { from: "engine", to: "orders", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("fkProbe", { from: "items", to: "orders", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("fkReply", { from: "orders", to: "items", anchor: "center", arrow: true, bend: -0.14 });
}

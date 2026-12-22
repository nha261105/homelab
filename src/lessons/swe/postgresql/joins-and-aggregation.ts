import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "postgresql", slug: "joins-and-aggregation",
  title: { vi: "JOIN và Aggregation", en: "Joins and aggregation" },
  added: "2026-11-29",
  summary: { vi: "Đơn 42 có hai dòng, đơn 43 có một, còn 44 chưa có dòng nào.", en: "Order 42 has two items, order 43 has one, and 44 has none." },
  level: "medium", minutes: 8, time: "PostgreSQL", memory: "JOIN / GROUP BY",
  goal: { vi: "Đối chiếu <code>1200 / 300 / 0</code>.", en: "Verify <code>1200 / 300 / 0</code>." },
  codeLang: "SQL",
  code: [
    "CREATE TEMP TABLE orders(id int PRIMARY KEY);",
    "CREATE TEMP TABLE items(order_id int, cents int);",
    "INSERT INTO orders VALUES (42),(43),(44);",
    "INSERT INTO items VALUES (42,500),(42,700),(43,300);",
    "SELECT o.id, i.cents FROM orders o JOIN items i ON i.order_id=o.id",
    "ORDER BY o.id, i.cents;",
    "SELECT o.id, COALESCE(SUM(i.cents),0) AS total",
    "FROM orders o LEFT JOIN items i ON i.order_id=o.id",
    "GROUP BY o.id ORDER BY o.id;",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "PostgreSQL", name: "Tutorial", lv: "★☆☆", url: "https://www.postgresql.org/docs/current/tutorial.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Tách đơn và dòng hàng", en: "Separate orders and items" }, kind: "problem",
      body: { vi: "Đơn 42 có hai dòng, đơn 43 có một, còn 44 chưa có dòng nào.", en: "Order 42 has two items, order 43 has one, and 44 has none." },
      lines: [1, 2, 3, 4], watch: { state: "42 / 43 / 44" }, verdict: "run", fit: "all",
      scene: {
        orders: { cls: "is-active" }, items: { cls: "is-active" },
        query: { text: "load fixture", cls: "" }, result: { text: "3 orders / 3 items", cls: "" },
        orderRows: { p: 1, cls: "" }, itemRows: { p: 1, cls: "" }, output: { p: 1, cls: "" },
        ordersPkt: { o: 0 }, itemsPkt: { o: 0 }, resultPkt: { o: 0 }, leftPkt: { o: 0 }, sumPkt: { o: 0 }, newItem: { o: 0 }, newTotal: { o: 0 },
      },
    },
    {
      title: { vi: "Nối theo mã đơn", en: "Join on the order ID" }, kind: "concept",
      body: { vi: "INNER JOIN tạo ba dòng khớp và bỏ đơn 44 khỏi kết quả.", en: "The inner join emits three matching rows and omits order 44." },
      lines: [5, 6], watch: { state: "INNER JOIN" }, verdict: "run", fit: "all",
      scene: {
        orders: { cls: "is-active" }, items: { cls: "is-active" },
        query: { text: "INNER JOIN", cls: "is-active" }, result: { text: "3 joined rows", cls: "is-active" },
        orderRows: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" },
        itemRows: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" },
        output: { p: 1, from: { p: 0 }, delay: 380, dur: 280, cls: "v-eq" },
        ordersPkt: { follow: "orderRows", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, dur: 300 },
        itemsPkt: { follow: "itemRows", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, dur: 300 },
        resultPkt: { follow: "output", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, delay: 380, dur: 300 },
        leftPkt: { o: 0 }, sumPkt: { o: 0 }, newItem: { o: 0 }, newTotal: { o: 0 },
      },
    },
    {
      title: { vi: "Giữ đơn rỗng", en: "Keep the empty order" }, kind: "step",
      body: { vi: "LEFT JOIN giữ đơn 44 với cột của Item bằng NULL.", en: "The left join keeps order 44 with NULL item columns." },
      lines: [8], watch: { state: "LEFT JOIN" }, verdict: "run", fit: "all",
      scene: {
        orders: { cls: "is-active" }, items: { cls: "is-active" },
        query: { text: "LEFT JOIN", cls: "is-active" }, result: { text: "44: NULL", cls: "is-warn" },
        orderRows: { p: 1, cls: "v-eq" }, itemRows: { p: 1, cls: "v-eq" },
        output: { p: 1, from: { p: 0 }, dur: 280, cls: "" },
        ordersPkt: { o: 0 }, itemsPkt: { o: 0 }, resultPkt: { o: 0 },
        leftPkt: { follow: "output", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, dur: 300 },
        sumPkt: { o: 0 }, newItem: { o: 0 }, newTotal: { o: 0 },
      },
    },
    {
      title: { vi: "Gom theo từng đơn", en: "Group by order" }, kind: "answer",
      body: { vi: "SUM cho 1.200 và 300, còn COALESCE đổi NULL của đơn trống thành 0.", en: "SUM yields 1,200 and 300, while COALESCE converts the empty order's NULL to 0." },
      lines: [7, 8, 9], watch: { state: "1200 / 300 / 0" }, verdict: "ac", fit: "all",
      scene: {
        orders: { cls: "is-active" }, items: { cls: "is-active" },
        query: { text: "GROUP BY", cls: "is-active" }, result: { text: "42=1200 43=300 44=0", cls: "is-good" },
        orderRows: { p: 1, cls: "" }, itemRows: { p: 1, cls: "" }, output: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" },
        ordersPkt: { o: 0 }, itemsPkt: { o: 0 }, resultPkt: { o: 0 }, leftPkt: { o: 0 },
        sumPkt: { follow: "output", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, dur: 300 }, newItem: { o: 0 }, newTotal: { o: 0 },
      },
    },
    {
      title: { vi: "So hai kết quả", en: "Compare the queries" }, kind: "recap",
      body: { vi: "Đếm số dòng trước và sau GROUP BY, rồi thêm một dòng hàng và quan sát tổng của nhóm tương ứng.", en: "Count rows with and without GROUP BY, then add one item and observe its group's total." },
      lines: [5, 7, 9], watch: { state: "Order total" }, verdict: "ac", fit: "all",
      scene: {
        orders: { cls: "is-active" }, items: { cls: "is-active" },
        query: { text: "GROUP BY", cls: "is-active" }, result: { text: "one group changes", cls: "is-active" },
        orderRows: { p: 1, cls: "" }, itemRows: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" },
        output: { p: 1, from: { p: 0 }, delay: 380, dur: 280, cls: "v-eq" },
        ordersPkt: { o: 0 }, itemsPkt: { o: 0 }, resultPkt: { o: 0 }, leftPkt: { o: 0 }, sumPkt: { o: 0 },
        newItem: { follow: "itemRows", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, dur: 300 },
        newTotal: { follow: "output", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, delay: 380, dur: 300 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("orders", { shape: shapes.db({ title: "ORDERS", label: "42 / 43 / 44", w: 160 }), x: -3.6, y: 0, shadow: true });
  scene.add("items", { shape: shapes.db({ title: "ORDER_ITEMS", label: "42×2 / 43×1", w: 160 }), x: 3.6, y: 0, shadow: true });
  scene.add("query", { shape: shapes.entity({ icon: "cpu", title: "POSTGRES", label: "load fixture", w: 176 }), x: 0, y: 7, shadow: true });
  scene.add("result", { shape: shapes.doc({ title: "RESULT", label: "3 orders / 3 items", w: 190 }), x: 5, y: 7, shadow: true });
  scene.add("ordersPkt", { shape: shapes.packet({ text: "orders" }), x: -3.6, y: 0, o: 0, at: 0.5 });
  scene.add("itemsPkt", { shape: shapes.packet({ text: "items" }), x: 3.6, y: 0, o: 0, at: 0.5 });
  scene.add("resultPkt", { shape: shapes.packet({ text: "3 rows" }), x: 0, y: 7, o: 0, at: 0.5 });
  scene.add("leftPkt", { shape: shapes.packet({ text: "NULL" }), x: 0, y: 7, o: 0, at: 0.5 });
  scene.add("sumPkt", { shape: shapes.packet({ text: "SUM" }), x: 0, y: 7, o: 0, at: 0.5 });
  scene.add("newItem", { shape: shapes.packet({ text: "item" }), x: 3.6, y: 0, o: 0, at: 0.5 });
  scene.add("newTotal", { shape: shapes.packet({ text: "total" }), x: 0, y: 7, o: 0, at: 0.5 });
  scene.link("orderRows", { from: "orders", to: "query", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("itemRows", { from: "items", to: "query", anchor: "center", arrow: true, bend: -0.14 });
  scene.link("output", { from: "query", to: "result", anchor: "center", arrow: true, bend: 0 });
}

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
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Nối theo mã đơn", en: "Join on the order ID" }, kind: "concept",
      body: { vi: "INNER JOIN tạo ba dòng khớp và bỏ đơn 44 khỏi kết quả.", en: "The inner join emits three matching rows and omits order 44." },
      lines: [5, 6], watch: { state: "INNER JOIN" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Giữ đơn rỗng", en: "Keep the empty order" }, kind: "step",
      body: { vi: "LEFT JOIN giữ đơn 44 với cột của Item bằng NULL.", en: "The left join keeps order 44 with NULL item columns." },
      lines: [8], watch: { state: "LEFT JOIN" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Gom theo từng đơn", en: "Group by order" }, kind: "answer",
      body: { vi: "SUM cho 1.200 và 300, còn COALESCE đổi NULL của đơn trống thành 0.", en: "SUM yields 1,200 and 300, while COALESCE converts the empty order's NULL to 0." },
      lines: [7, 8, 9], watch: { state: "1200 / 300 / 0" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "So hai kết quả", en: "Compare the queries" }, kind: "recap",
      body: { vi: "Đếm số dòng trước và sau GROUP BY, rồi thêm một dòng hàng và quan sát tổng của nhóm tương ứng.", en: "Count rows with and without GROUP BY, then add one item and observe its group's total." },
      lines: [5, 7, 9], watch: { state: "Order total" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "42 / 43 / 44", w: 136, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "INNER JOIN", w: 116, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "LEFT JOIN", w: 106, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "1200 / 300 / 0", w: 156, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Order total", w: 126, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

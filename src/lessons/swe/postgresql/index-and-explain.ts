import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "postgresql", slug: "index-and-explain",
  title: { vi: "Index và Query Plan", en: "Indexes and query plans" },
  added: "2026-11-29",
  summary: { vi: "100.000 đơn chia đều theo 1.000 customer. Customer 42 khớp 100 dòng.", en: "There are 100,000 orders over 1,000 customers. Customer 42 matches 100 rows." },
  level: "medium", minutes: 8, time: "PostgreSQL", memory: "EXPLAIN ANALYZE",
  goal: { vi: "Đối chiếu <code>100 matches</code>.", en: "Verify <code>100 matches</code>." },
  codeLang: "SQL",
  code: [
    "CREATE TEMP TABLE orders AS",
    "SELECT id,id%1000 AS customer_id FROM generate_series(1,100000) s(id);",
    "ANALYZE orders;",
    "EXPLAIN (ANALYZE,BUFFERS) SELECT * FROM orders WHERE customer_id=42;",
    "CREATE INDEX ON orders(customer_id);",
    "EXPLAIN (ANALYZE,BUFFERS) SELECT * FROM orders WHERE customer_id=42;",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "PostgreSQL", name: "Using EXPLAIN", lv: "★☆☆", url: "https://www.postgresql.org/docs/current/using-explain.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Tạo dữ liệu thử", en: "Load the fixture" }, kind: "problem",
      body: { vi: "100.000 đơn chia đều theo 1.000 customer. Customer 42 khớp 100 dòng.", en: "There are 100,000 orders over 1,000 customers. Customer 42 matches 100 rows." },
      lines: [1, 2, 3], watch: { state: "100k rows" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Đọc kế hoạch ban đầu", en: "Inspect the baseline plan" }, kind: "concept",
      body: { vi: "EXPLAIN ANALYZE thật sự chạy SELECT. Tìm Seq Scan và các dòng bị lọc.", en: "EXPLAIN ANALYZE executes the query. Look for a sequential scan and rows filtered out." },
      lines: [4], watch: { state: "No index" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Thêm Index đúng cột", en: "Add a targeted index" }, kind: "step",
      body: { vi: "Index nằm trên cột dùng trong WHERE để Postgres có đường tìm nhóm nhỏ.", en: "Index the WHERE column so Postgres has another way to find the small group." },
      lines: [5], watch: { state: "customer_id" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "So kế hoạch và buffer", en: "Compare plans and buffers" }, kind: "answer",
      body: { vi: "Số dòng vẫn là 100. Planner có thể chọn Bitmap hoặc Index Scan, và số buffer phản ánh lượng dữ liệu chạm.", en: "The result remains 100 rows. The planner may choose a bitmap or index scan, and buffers show how much data was touched." },
      lines: [6], watch: { state: "100 matches" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đổi điều kiện thử", en: "Change the predicate" }, kind: "recap",
      body: { vi: "Mở rộng WHERE để khớp nhiều customer và xem khi nào Planner chọn Seq Scan.", en: "Expand the WHERE predicate and see when the planner prefers a sequential scan." },
      lines: [4, 6], watch: { state: "Selectivity" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1 },
        edge24: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "100k rows", w: 106, h: 38 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "No index", w: 96, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "customer_id", w: 126, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "100 matches", w: 126, h: 38 }), x: -1.58, y: 5.1, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Selectivity", w: 126, h: 38 }), x: 1.58, y: 5.1, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

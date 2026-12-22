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
        client: { cls: "is-active" }, engine: { cls: "is-active" },
        orders: { cls: "is-active" }, index: { o: 0 }, plan: { text: "loaded", cls: "" },
        query: { p: 1, cls: "" }, scan: { p: 1, cls: "" },
        rows: { p: 1, cls: "" }, lookup: { p: 0, cls: "" }, tids: { p: 0, cls: "" }, explain: { p: 1, cls: "" },
        sql: { o: 0 }, fullScan: { o: 0 }, createIdx: { o: 0 }, key: { o: 0 }, rowIds: { o: 0 }, matches: { o: 0 }, planPkt: { o: 0 }, broad: { o: 0 },
      },
    },
    {
      title: { vi: "Đọc kế hoạch ban đầu", en: "Inspect the baseline plan" }, kind: "concept",
      body: { vi: "EXPLAIN ANALYZE thật sự chạy SELECT. Tìm Seq Scan và các dòng bị lọc.", en: "EXPLAIN ANALYZE executes the query. Look for a sequential scan and rows filtered out." },
      lines: [4], watch: { state: "No index" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active" }, engine: { cls: "is-active" },
        orders: { cls: "is-active" }, index: { o: 0 }, plan: { text: "Seq Scan 100", cls: "is-active" },
        query: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" },
        scan: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "v-lt" },
        rows: { p: 1, cls: "" }, lookup: { p: 0, cls: "" }, tids: { p: 0, cls: "" },
        explain: { p: 1, from: { p: 0 }, delay: 640, dur: 280, cls: "v-eq" },
        sql: { follow: "query", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, dur: 300 },
        fullScan: { follow: "scan", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, delay: 280, dur: 300 },
        createIdx: { o: 0 }, key: { o: 0 }, rowIds: { o: 0 }, matches: { o: 0 },
        planPkt: { follow: "explain", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, delay: 640, dur: 300 }, broad: { o: 0 },
      },
    },
    {
      title: { vi: "Thêm Index đúng cột", en: "Add a targeted index" }, kind: "step",
      body: { vi: "Index nằm trên cột dùng trong WHERE để Postgres có đường tìm nhóm nhỏ.", en: "Index the WHERE column so Postgres has another way to find the small group." },
      lines: [5], watch: { state: "customer_id" }, verdict: "run", fit: "all",
      scene: {
        client: { cls: "is-active" }, engine: { cls: "is-active" },
        orders: { cls: "is-active" }, index: { o: 1, cls: "is-active" }, plan: { text: "index added", cls: "is-good" },
        query: { p: 1, cls: "" }, scan: { p: 1, cls: "" }, rows: { p: 1, cls: "" },
        lookup: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" }, tids: { p: 0, cls: "" }, explain: { p: 1, cls: "" },
        sql: { o: 0 }, fullScan: { o: 0 },
        createIdx: { follow: "lookup", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, dur: 300 },
        key: { o: 0 }, rowIds: { o: 0 }, matches: { o: 0 }, planPkt: { o: 0 }, broad: { o: 0 },
      },
    },
    {
      title: { vi: "So kế hoạch và buffer", en: "Compare plans and buffers" }, kind: "answer",
      body: { vi: "Số dòng vẫn là 100. Planner có thể chọn Bitmap hoặc Index Scan, và số buffer phản ánh lượng dữ liệu chạm.", en: "The result remains 100 rows. The planner may choose a bitmap or index scan, and buffers show how much data was touched." },
      lines: [6], watch: { state: "100 matches" }, verdict: "ac", fit: "all",
      scene: {
        client: { cls: "is-active" }, engine: { cls: "is-active" },
        orders: { cls: "is-active" }, index: { o: 1, cls: "is-active" }, plan: { text: "Bitmap or Index", cls: "is-good" },
        query: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" },
        scan: { p: 1, cls: "" }, rows: { p: 1, from: { p: 0 }, delay: 640, dur: 280, cls: "v-eq" },
        lookup: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" },
        tids: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "v-eq" },
        explain: { p: 1, from: { p: 0 }, delay: 640, dur: 280, cls: "v-eq" },
        sql: { follow: "query", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, dur: 300 },
        fullScan: { o: 0 }, createIdx: { o: 0 },
        key: { follow: "lookup", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, dur: 300 },
        rowIds: { follow: "tids", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, delay: 280, dur: 300 },
        matches: { follow: "rows", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, delay: 640, dur: 300 },
        planPkt: { follow: "explain", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, delay: 640, dur: 300 }, broad: { o: 0 },
      },
    },
    {
      title: { vi: "Đổi điều kiện thử", en: "Change the predicate" }, kind: "recap",
      body: { vi: "Mở rộng WHERE để khớp nhiều customer và xem khi nào Planner chọn Seq Scan.", en: "Expand the WHERE predicate and see when the planner prefers a sequential scan." },
      lines: [4, 6], watch: { state: "Selectivity" }, verdict: "ac", fit: "all",
      scene: {
        client: { cls: "is-active" }, engine: { cls: "is-active" },
        orders: { cls: "is-active" }, index: { o: 1, cls: "is-active" }, plan: { text: "Planner choice", cls: "is-warn" },
        query: { p: 1, cls: "" }, scan: { p: 1, from: { p: 0 }, dur: 280, cls: "v-lt" },
        rows: { p: 1, cls: "" }, lookup: { p: 1, cls: "" }, tids: { p: 1, cls: "" },
        explain: { p: 1, from: { p: 0 }, delay: 640, dur: 280, cls: "v-eq" },
        sql: { o: 0 }, fullScan: { o: 0 }, createIdx: { o: 0 }, key: { o: 0 }, rowIds: { o: 0 }, matches: { o: 0 },
        planPkt: { follow: "explain", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, delay: 640, dur: 300 },
        broad: { follow: "scan", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, dur: 300 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ w: 140, label: "EXPLAIN" }), x: -4.5, y: 0, shadow: true });
  scene.add("engine", { shape: shapes.entity({ icon: "cpu", title: "ENGINE", label: "planner", w: 160 }), x: 0, y: 0, shadow: true });
  scene.add("orders", { shape: shapes.db({ title: "HEAP TABLE", label: "orders 100k", w: 136 }), x: 4.5, y: 0, shadow: true });
  scene.add("plan", { shape: shapes.doc({ title: "EXPLAIN", label: "loaded", w: 170 }), x: 0, y: 7, shadow: true });
  scene.add("index", { shape: shapes.doc({ title: "BTREE INDEX", label: "customer_id", w: 170 }), x: 4.5, y: 7, o: 0, shadow: true });
  scene.add("sql", { shape: shapes.packet({ text: "SELECT" }), x: -4.5, y: 0, o: 0, at: 0.5 });
  scene.add("fullScan", { shape: shapes.packet({ text: "100k" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("createIdx", { shape: shapes.packet({ text: "B-tree" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("key", { shape: shapes.packet({ text: "42" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("rowIds", { shape: shapes.packet({ text: "TIDs" }), x: 4.5, y: 7, o: 0, at: 0.5 });
  scene.add("matches", { shape: shapes.packet({ text: "100" }), x: 4.5, y: 0, o: 0, at: 0.5 });
  scene.add("planPkt", { shape: shapes.packet({ text: "plan" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("broad", { shape: shapes.packet({ text: "range" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.link("query", { from: "client", to: "engine", anchor: "center", arrow: true, bend: 0 });
  scene.link("scan", { from: "engine", to: "orders", anchor: "center", arrow: true, bend: 0 });
  scene.link("rows", { from: "orders", to: "engine", anchor: "center", arrow: true, bend: -0.16 });
  scene.link("lookup", { from: "engine", to: "index", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("tids", { from: "index", to: "orders", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("explain", { from: "engine", to: "plan", anchor: "center", arrow: true, bend: 0 });
}

import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "distributed-data", slug: "storage-and-consistency",
  title: { vi: "Storage Selection và Consistency", en: "Storage selection and consistency" },
  added: "2026-11-29",
  summary: { vi: "Tạo đơn ghi nhiều bảng và cần Transaction. Relational Database phù hợp cho ràng buộc này.", en: "An order writes several tables and needs a transaction. A relational database serves this requirement." },
  level: "hard", minutes: 8, time: "Distributed Data", memory: "Storage Decision Table",
  goal: { vi: "Đối chiếu <code>Paid / pending</code>.", en: "Verify <code>Paid / pending</code>." },
  codeLang: "TypeScript",
  code: [
    "const flows=[",
    "  [\"order transaction\",\"relational\",\"primary\"],",
    "  [\"catalog lookup\",\"key-value\",\"replica if stale is allowed\"],",
    "  [\"report file\",\"object\",\"object key\"]",
    "];",
    "for(const row of flows) console.log(row.join(\" | \"));",
    "const states = { primary:\"paid\", replica:\"pending\" };",
    "console.log(\"confirmation:\",states.primary,\"dashboard:\",states.replica);",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "AWS", name: "Use a purpose-built data store that best supports your data access and storage requirements", lv: "★☆☆", url: "https://docs.aws.amazon.com/wellarchitected/latest/framework/perf03-bp01.html" },
    { src: "AWS", name: "DynamoDB read consistency", lv: "★☆☆", url: "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Chọn theo access pattern", en: "Choose by access pattern" }, kind: "problem",
      body: { vi: "Tạo đơn ghi nhiều bảng và cần Transaction. Relational Database phù hợp cho ràng buộc này.", en: "An order writes several tables and needs a transaction. A relational database serves this requirement." },
      lines: [1], watch: { state: "Order + items" }, verdict: "run", fit: "all",
      scene: {
        api: { cls: "is-active" },
        primary: { text: "orders + items", cls: "is-active" }, replica: { text: "standby" },
        apiPrimary: { p: 1, from: { p: 0 }, dur: 280 }, apiKv: { p: 0 }, apiObject: { p: 0 },
        primaryReplica: { p: 0 }, primaryApi: { p: 0 }, replicaApi: { p: 0 },
        txn: { follow: "apiPrimary", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 280 },
        sku: { o: 0 }, report: { o: 0 }, paid: { o: 0 }, pending: { o: 0 }, paidLog: { o: 0 }, date: { o: 0 }, objectKey: { o: 0 },
      },
    },
    {
      title: { vi: "Đọc dữ liệu theo khóa", en: "Read values by key" }, kind: "concept",
      body: { vi: "Giá trị Catalog đọc theo SKU có thể dùng Key-Value Store khi không cần JOIN.", en: "Catalog values read by SKU can use a key-value store when joins are unnecessary." },
      lines: [3], watch: { state: "Catalog key" }, verdict: "run", fit: "all",
      scene: {
        api: { cls: "is-active" }, kv: { cls: "is-active" },
        primary: { text: "orders + items" }, replica: { text: "standby" },
        apiPrimary: { p: 0 }, apiKv: { p: 1, from: { p: 0 }, dur: 280 }, apiObject: { p: 0 },
        primaryReplica: { p: 0 }, primaryApi: { p: 0 }, replicaApi: { p: 0 },
        txn: { o: 0 }, sku: { follow: "apiKv", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 280 },
        report: { o: 0 }, paid: { o: 0 }, pending: { o: 0 }, paidLog: { o: 0 }, date: { o: 0 }, objectKey: { o: 0 },
      },
    },
    {
      title: { vi: "Lưu Blob theo Object Key", en: "Store blobs by object key" }, kind: "step",
      body: { vi: "File báo cáo phù hợp Object Storage. Trong DB, giữ metadata và Object Key để tìm file.", en: "Report files suit object storage. Keep metadata and the object key in the database to locate the file." },
      lines: [5], watch: { state: "Report object" }, verdict: "run", fit: "all",
      scene: {
        api: { cls: "is-active" }, objectStore: { cls: "is-active" },
        primary: { text: "orders + items", cls: "is-active" }, replica: { text: "standby" },
        apiPrimary: { p: 1, from: { p: 0 }, dur: 280 }, apiKv: { p: 0 }, apiObject: { p: 1, from: { p: 0 }, dur: 280 },
        primaryReplica: { p: 0 }, primaryApi: { p: 0 }, replicaApi: { p: 0 },
        txn: { o: 0 }, sku: { o: 0 }, report: { follow: "apiObject", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 280 },
        paid: { o: 0 }, pending: { o: 0 }, paidLog: { o: 0 }, date: { o: 0 },
        objectKey: { follow: "apiPrimary", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 280 },
      },
    },
    {
      title: { vi: "Nối Consistency với trải nghiệm", en: "Tie consistency to the user flow" }, kind: "answer",
      body: { vi: "Xác nhận thanh toán cần đọc được lần ghi của mình. Dashboard tổng hợp có thể chấp nhận dữ liệu trễ trong giới hạn đã chốt.", en: "Payment confirmation needs to read its own write. Aggregate dashboards can tolerate lag within an agreed bound." },
      lines: [7], watch: { state: "Paid / pending" }, verdict: "ac", fit: "all",
      scene: {
        api: { cls: "is-active" },
        primary: { text: "paid", cls: "is-good", delay: 640, dur: 280 }, replica: { text: "pending", cls: "is-warn", delay: 640, dur: 280 },
        apiPrimary: { p: 0 }, apiKv: { p: 0 }, apiObject: { p: 0 },
        primaryReplica: { p: 1, from: { p: 0 }, dur: 280 }, primaryApi: { p: 1, from: { p: 0 }, dur: 280 }, replicaApi: { p: 1, from: { p: 0 }, dur: 280 },
        txn: { o: 0 }, sku: { o: 0 }, report: { o: 0 },
        paidLog: { follow: "primaryReplica", at: 0.48, from: { at: 0.14, o: 0 }, o: 1, cls: "is-active", dur: 280 },
        paid: { follow: "primaryApi", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-good", dur: 280 },
        pending: { follow: "replicaApi", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-warn", dur: 280 },
        date: { o: 0 }, objectKey: { o: 0 },
      },
    },
    {
      title: { vi: "Ghi điều kiện cho từng kho", en: "Document each storage decision" }, kind: "recap",
      body: { vi: "Thêm một access pattern, chẳng hạn lọc đơn theo ngày. Đánh giá query, độ trễ và Consistency riêng cho luồng đó.", en: "Add an access pattern, such as filtering orders by day. Evaluate query shape, latency, and consistency for that flow." },
      lines: [8], watch: { state: "Decision table" }, verdict: "ac", fit: "all",
      scene: {
        api: { cls: "is-active" },
        primary: { text: "orders + items", cls: "is-active" }, replica: { text: "standby" },
        apiPrimary: { p: 1, from: { p: 0 }, dur: 280 }, apiKv: { p: 1, from: { p: 0 }, dur: 280 }, apiObject: { p: 1, from: { p: 0 }, dur: 280 },
        primaryReplica: { p: 0 }, primaryApi: { p: 0 }, replicaApi: { p: 0 },
        txn: { o: 0 }, report: { o: 0 }, paid: { o: 0 }, pending: { o: 0 }, paidLog: { o: 0 },
        date: { follow: "apiPrimary", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 280 },
        sku: { follow: "apiKv", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 190, dur: 280 },
        objectKey: { follow: "apiObject", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 380, dur: 280 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("objectStore", { shape: shapes.entity({ icon: "folder", title: "OBJECT", label: "reports", w: 142 }), x: -4.35, y: 0, shadow: true });
  scene.add("api", { shape: shapes.server({ title: "API", label: "request", w: 142 }), x: 0, y: 0, shadow: true });
  scene.add("kv", { shape: shapes.db({ title: "KEY/VALUE", label: "sku → item", w: 136, h: 86 }), x: 4.35, y: 0, shadow: true });
  scene.add("primary", { shape: shapes.db({ title: "RELATIONAL", label: "orders + items", w: 136, h: 86 }), x: -2.5, y: 7.5, shadow: true });
  scene.add("replica", { shape: shapes.db({ title: "REPLICA", label: "standby", w: 136, h: 86 }), x: 2.5, y: 7.5, shadow: true });
  scene.link("apiPrimary", { from: "api", to: "primary", anchor: "center", arrow: true, bend: 0.08 });
  scene.link("apiKv", { from: "api", to: "kv", anchor: "center", arrow: true, bend: 0 });
  scene.link("apiObject", { from: "api", to: "objectStore", anchor: "center", arrow: true, bend: 0 });
  scene.link("primaryReplica", { from: "primary", to: "replica", anchor: "center", arrow: true, bend: 0 });
  scene.link("primaryApi", { from: "primary", to: "api", anchor: "center", arrow: true, bend: -0.12 });
  scene.link("replicaApi", { from: "replica", to: "api", anchor: "center", arrow: true, bend: 0.12 });
  scene.add("txn", { shape: shapes.packet({ text: "TXN", icon: "table" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("sku", { shape: shapes.packet({ text: "SKU", icon: "key" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("report", { shape: shapes.packet({ text: "report", icon: "file" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("paid", { shape: shapes.packet({ text: "paid" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("pending", { shape: shapes.packet({ text: "pending" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("paidLog", { shape: shapes.packet({ text: "paid" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("date", { shape: shapes.packet({ text: "date" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("objectKey", { shape: shapes.packet({ text: "key", icon: "file" }), x: 0, y: 0, o: 0, at: 0.5 });
}

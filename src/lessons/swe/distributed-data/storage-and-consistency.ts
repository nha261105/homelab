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
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Đọc dữ liệu theo khóa", en: "Read values by key" }, kind: "concept",
      body: { vi: "Giá trị Catalog đọc theo SKU có thể dùng Key-Value Store khi không cần JOIN.", en: "Catalog values read by SKU can use a key-value store when joins are unnecessary." },
      lines: [3], watch: { state: "Catalog key" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Lưu Blob theo Object Key", en: "Store blobs by object key" }, kind: "step",
      body: { vi: "File báo cáo phù hợp Object Storage. Trong DB, giữ metadata và Object Key để tìm file.", en: "Report files suit object storage. Keep metadata and the object key in the database to locate the file." },
      lines: [5], watch: { state: "Report object" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Nối Consistency với trải nghiệm", en: "Tie consistency to the user flow" }, kind: "answer",
      body: { vi: "Xác nhận thanh toán cần đọc được lần ghi của mình. Dashboard tổng hợp có thể chấp nhận dữ liệu trễ trong giới hạn đã chốt.", en: "Payment confirmation needs to read its own write. Aggregate dashboards can tolerate lag within an agreed bound." },
      lines: [7], watch: { state: "Paid / pending" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge13: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Ghi điều kiện cho từng kho", en: "Document each storage decision" }, kind: "recap",
      body: { vi: "Thêm một access pattern, chẳng hạn lọc đơn theo ngày. Đánh giá query, độ trễ và Consistency riêng cho luồng đó.", en: "Add an access pattern, such as filtering orders by day. Evaluate query shape, latency, and consistency for that flow." },
      lines: [8], watch: { state: "Decision table" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge13: { p: 1 },
        edge34: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "Order + items", w: 146, h: 38 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Catalog key", w: 126, h: 38 }), x: 0, y: 2.5, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Report object", w: 146, h: 38 }), x: -1.58, y: 5.1, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Paid / pending", w: 156, h: 38 }), x: 1.58, y: 5.1, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Decision table", w: 156, h: 38 }), x: 0, y: 7.5, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "distributed-data", slug: "shard-key",
  title: { vi: "Chọn Shard Key", en: "Choosing a shard key" },
  added: "2026-11-29",
  summary: { vi: "Customer 0 có 18 đơn, sáu customer khác có một đơn mỗi người. Có ba shard.", en: "Customer 0 owns 18 orders, and six others own one each. There are three shards." },
  level: "hard", minutes: 8, time: "Distributed Data", memory: "Partitioning Model",
  goal: { vi: "Đối chiếu <code>20,2,2 vs 8,8,8</code>.", en: "Verify <code>20,2,2 vs 8,8,8</code>." },
  codeLang: "TypeScript",
  code: [
    "const orders=Array.from({length:24},(_,i)=&gt;({id:i,customer:i&lt;18?0:i-17}));",
    "function place(key: (order: (typeof orders)[number]) =&gt; number) {",
    "  const bins=[0,0,0], customerShards = new Set&lt;number&gt;();",
    "  for(const row of orders){",
    "    const shard=key(row)%3;",
    "    bins[shard]++;",
    "    if(row.customer===0) customerShards.add(shard);",
    "  }",
    "  console.log(bins.join(\",\"),customerShards.size);",
    "}",
    "place(row=&gt;row.customer);",
    "place(row=&gt;row.id);",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Redis", name: "Scale with Redis Cluster", lv: "★☆☆", url: "https://redis.io/docs/latest/operate/oss_and_stack/management/scaling/" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Nhìn phân bố dữ liệu", en: "Inspect the workload" }, kind: "problem",
      body: { vi: "Customer 0 có 18 đơn, sáu customer khác có một đơn mỗi người. Có ba shard.", en: "Customer 0 owns 18 orders, and six others own one each. There are three shards." },
      lines: [1], watch: { state: "24 orders" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Gom lịch sử một Customer", en: "Keep one customer's history together" }, kind: "concept",
      body: { vi: "key Customer gom mọi đơn của một người vào cùng shard. Customer 0 góp 18 đơn vào shard 0.", en: "A customer key co-locates a customer's history. Customer 0 contributes 18 orders to shard 0." },
      lines: [4], watch: { state: "Customer key" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Trải đơn theo ID", en: "Spread orders by ID" }, kind: "step",
      body: { vi: "ID liên tiếp chia đều bằng modulo 3 trong fixture. Lịch sử Customer 0 nằm trên cả ba shard.", en: "Sequential IDs distribute evenly under modulo 3 in this fixture. Customer 0's history spans all three shards." },
      lines: [7], watch: { state: "Order key" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đo skew và fan-out", en: "Measure skew and fan-out" }, kind: "answer",
      body: { vi: "Customer key cho tải 20, 2, 2 và chỉ hỏi một shard. Order key cho 8, 8, 8 nhưng cần hỏi ba shard để đọc lịch sử.", en: "Customer keys give counts 20, 2, 2 and query one shard. Order keys yield 8, 8, 8 but fan out to three shards for history." },
      lines: [10], watch: { state: "20,2,2 vs 8,8,8" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Chọn theo cách truy cập", en: "Choose for the access pattern" }, kind: "recap",
      body: { vi: "Đổi số đơn của Customer lớn và chạy lại. Ngoài số dòng, đo cả write rate và tần suất truy vấn lịch sử.", en: "Change the heavy customer's order count and rerun. Measure write rate and history-query frequency in addition to row counts." },
      lines: [12], watch: { state: "Access pattern" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "24 orders", w: 106, h: 38 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Customer key", w: 136, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Order key", w: 106, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "20,2,2 vs 8,8,8", w: 166, h: 38 }), x: -1.58, y: 5.1, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Access pattern", w: 156, h: 38 }), x: 1.58, y: 5.1, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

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
        router: { text: "key % 3" }, shard0: { text: "0 rows" }, shard1: { text: "0 rows" }, shard2: { text: "0 rows" },
        inputRoute: { p: 1, from: { p: 0 }, dur: 280 }, route0: { p: 0 }, route1: { p: 0 }, route2: { p: 0 },
        orders: { follow: "inputRoute", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 280 },
        hotCustomer: { o: 0 }, id0: { o: 0 }, id1: { o: 0 }, id2: { o: 0 }, history0: { o: 0 }, history1: { o: 0 }, history2: { o: 0 },
      },
    },
    {
      title: { vi: "Gom lịch sử một Customer", en: "Keep one customer's history together" }, kind: "concept",
      body: { vi: "key Customer gom mọi đơn của một người vào cùng shard. Customer 0 góp 18 đơn vào shard 0.", en: "A customer key co-locates a customer's history. Customer 0 contributes 18 orders to shard 0." },
      lines: [4], watch: { state: "Customer key" }, verdict: "run", fit: "all",
      scene: {
        router: { text: "customer % 3", cls: "is-active" }, shard0: { text: "20 rows", cls: "is-warn" }, shard1: { text: "2 rows" }, shard2: { text: "2 rows" },
        inputRoute: { p: 1 }, route0: { p: 1, from: { p: 0 }, dur: 280 }, route1: { p: 1, from: { p: 0 }, dur: 280 }, route2: { p: 1, from: { p: 0 }, dur: 280 },
        orders: { o: 0 },
        hotCustomer: { follow: "route0", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-warn", dur: 280 },
        id0: { o: 0 }, id1: { o: 0 }, id2: { o: 0 }, history0: { o: 0 }, history1: { o: 0 }, history2: { o: 0 },
      },
    },
    {
      title: { vi: "Trải đơn theo ID", en: "Spread orders by ID" }, kind: "step",
      body: { vi: "ID liên tiếp chia đều bằng modulo 3 trong fixture. Lịch sử Customer 0 nằm trên cả ba shard.", en: "Sequential IDs distribute evenly under modulo 3 in this fixture. Customer 0's history spans all three shards." },
      lines: [7], watch: { state: "Order key" }, verdict: "run", fit: "all",
      scene: {
        router: { text: "order ID % 3", cls: "is-active" }, shard0: { text: "8 rows" }, shard1: { text: "8 rows" }, shard2: { text: "8 rows" },
        inputRoute: { p: 1 }, route0: { p: 1 }, route1: { p: 1 }, route2: { p: 1 },
        orders: { o: 0 }, hotCustomer: { o: 0 },
        id0: { follow: "route0", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 280 },
        id1: { follow: "route1", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 280 },
        id2: { follow: "route2", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 280 },
        history0: { o: 0 }, history1: { o: 0 }, history2: { o: 0 },
      },
    },
    {
      title: { vi: "Đo skew và fan-out", en: "Measure skew and fan-out" }, kind: "answer",
      body: { vi: "Customer key cho tải 20, 2, 2 và chỉ hỏi một shard. Order key cho 8, 8, 8 nhưng cần hỏi ba shard để đọc lịch sử.", en: "Customer keys give counts 20, 2, 2 and query one shard. Order keys yield 8, 8, 8 but fan out to three shards for history." },
      lines: [10], watch: { state: "20,2,2 vs 8,8,8" }, verdict: "ac", fit: "all",
      scene: {
        router: { text: "order ID % 3", cls: "is-good" }, shard0: { text: "8 rows", cls: "is-good" }, shard1: { text: "8 rows", cls: "is-good" }, shard2: { text: "8 rows", cls: "is-good" },
        inputRoute: { p: 1 }, route0: { p: 1 }, route1: { p: 1 }, route2: { p: 1 },
        orders: { o: 0 }, hotCustomer: { o: 0 }, id0: { o: 0 }, id1: { o: 0 }, id2: { o: 0 },
        history0: { follow: "route0", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-active", dur: 280 },
        history1: { follow: "route1", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-active", dur: 280 },
        history2: { follow: "route2", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-active", dur: 280 },
      },
    },
    {
      title: { vi: "Chọn theo cách truy cập", en: "Choose for the access pattern" }, kind: "recap",
      body: { vi: "Đổi số đơn của Customer lớn và chạy lại. Ngoài số dòng, đo cả write rate và tần suất truy vấn lịch sử.", en: "Change the heavy customer's order count and rerun. Measure write rate and history-query frequency in addition to row counts." },
      lines: [12], watch: { state: "Access pattern" }, verdict: "ac", fit: "all",
      scene: {
        router: { text: "customer % 3", cls: "is-warn" }, shard0: { text: "20 rows", cls: "is-warn" }, shard1: { text: "2 rows" }, shard2: { text: "2 rows" },
        inputRoute: { p: 1 }, route0: { p: 1 }, route1: { p: 1 }, route2: { p: 1 },
        orders: { o: 0 }, id0: { o: 0 }, id1: { o: 0 }, id2: { o: 0 }, history0: { o: 0 }, history1: { o: 0 }, history2: { o: 0 },
        hotCustomer: { follow: "route0", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-warn", dur: 280 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("input", { shape: shapes.doc({ title: "WORKLOAD", label: "24 orders", sub: "C0: 18 · six × 1", w: 160 }), x: -4.85, y: 0, shadow: true });
  scene.add("router", { shape: shapes.entity({ icon: "hash", title: "ROUTER", label: "key % 3", w: 176 }), x: 0, y: 0, shadow: true });
  scene.add("shard0", { shape: shapes.db({ title: "SHARD 0", label: "0 rows", w: 120, h: 86 }), x: -3.8, y: 6.8, shadow: true });
  scene.add("shard1", { shape: shapes.db({ title: "SHARD 1", label: "0 rows", w: 120, h: 86 }), x: 0, y: 6.8, shadow: true });
  scene.add("shard2", { shape: shapes.db({ title: "SHARD 2", label: "0 rows", w: 120, h: 86 }), x: 3.8, y: 6.8, shadow: true });
  scene.link("inputRoute", { from: "input", to: "router", anchor: "center", arrow: true, bend: 0 });
  scene.link("route0", { from: "router", to: "shard0", anchor: "center", arrow: true, bend: 0.1 });
  scene.link("route1", { from: "router", to: "shard1", anchor: "center", arrow: true, bend: 0 });
  scene.link("route2", { from: "router", to: "shard2", anchor: "center", arrow: true, bend: -0.1 });
  scene.add("orders", { shape: shapes.packet({ text: "orders", icon: "doc" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("hotCustomer", { shape: shapes.packet({ text: "C0 ×18", icon: "user" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("id0", { shape: shapes.packet({ text: "ID%3" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("id1", { shape: shapes.packet({ text: "ID%3" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("id2", { shape: shapes.packet({ text: "ID%3" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("history0", { shape: shapes.packet({ text: "history" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("history1", { shape: shapes.packet({ text: "history" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("history2", { shape: shapes.packet({ text: "history" }), x: 0, y: 0, o: 0, at: 0.5 });
}

import type { Lesson } from "../../../lib/types";

// packets: `go` crosses and vanishes, `stay` parks mid-link; `draw` draws a link
const go = (follow: string, text: string, cls = "is-active", delay = 0) => ({ follow, text, cls, delay, at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 });
const stay = (follow: string, text: string, cls = "is-active", delay = 0) => ({ follow, text, cls, delay, at: 0.55, from: { at: 0.15, o: 0 }, o: 1, dur: 360 });
const draw = (delay = 0, cls = "") => ({ p: 1, from: { p: 0 }, delay, dur: 340, cls });
// every node whose text changes, so each step states the whole picture
const state = (client: [string, string], api: string, keys: [string, string], orders: [string, string]) => ({
  client: { text: client[0], sub: client[1] }, api: { text: api },
  keys: { text: keys[0], sub: keys[1] }, orders: { text: orders[0], sub: orders[1] },
});

export const lesson: Lesson = {
  track: "swe", topic: "distributed-workflows", slug: "idempotency-key",
  title: { vi: "Idempotency Key cho thao tác tạo đơn", en: "Idempotency keys for order creation" },
  added: "2026-11-29",
  summary: { vi: "Client tạo khóa cho một lần tạo đơn. Hai lượt gửi lại dùng cùng key và payload.", en: "The client assigns a key to one order operation. Repeated sends use the same key and payload." },
  level: "hard", minutes: 8, time: "Distributed Systems", memory: "Concurrent Requests",
  goal: { vi: "Đối chiếu <code>42, 42 / 1</code>.", en: "Verify <code>42, 42 / 1</code>." },
  codeLang: "TypeScript",
  code: [
    "type Payload = {qty: number};",
    "type Reply = [status: number, id: number | null];",
    "const entries = new Map&lt;string, {signature: string; result: Promise&lt;Reply&gt;}&gt;();",
    "const orders = new Map&lt;number, Payload&gt;();",
    "let nextId=42;",
    "function create(key: string, payload: Payload): Promise&lt;Reply&gt; {",
    "  const signature=JSON.stringify(payload); // fixed schema fixture",
    "  const known=entries.get(key);",
    "  if(known) {",
    "    if(known.signature!==signature) return Promise.resolve([409,null]);",
    "    return known.result;",
    "  }",
    "  const result=Promise.resolve().then&lt;[number, number]&gt;(()=&gt;{",
    "    const id=nextId++;",
    "    orders.set(id,payload);",
    "    return [201,id];",
    "  });",
    "  entries.set(key,{signature,result});",
    "  return result;",
    "}",
    "const replies=await Promise.all([create(\"key-a\",{qty:2}),create(\"key-a\",{qty:2})]);",
    "console.log(replies.map(r=&gt;r[1]).join(\",\"),orders.size,(await create(\"key-a\",{qty:3}))[0]);",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "AWS", name: "Transactional outbox pattern", lv: "★☆☆", url: "https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html" },
  ],
  sceneOptions: { unit: 62 },
  entrance: ["client", "api", "orders", "keys"],
  legend: [
    { cls: "acc", label: { vi: "đang xử lý", en: "processing" } },
    { cls: "wa", label: { vi: "mất phản hồi", en: "lost reply" } },
    { cls: "ac", label: { vi: "một đơn", en: "one order" } },
  ],
  steps: [
    {
      title: { vi: "Gắn khóa với một thao tác", en: "Associate a key with one operation" }, kind: "problem",
      body: { vi: "Client tạo khóa cho một lần tạo đơn. Hai lượt gửi lại dùng cùng key và payload.", en: "The client assigns a key to one order operation. Repeated sends use the same key and payload." },
      lines: [6, 7, 20], watch: { state: "POST key-a" }, verdict: "run", fit: "all",
      scene: {
        ...state(["POST key-a", "qty: 2"], "create()", ["empty", "no key yet"], ["—", "count: 0"]),
        client: { text: "POST key-a", sub: "qty: 2", cls: "is-active" },
        req: draw(),
        p1: stay("req", "key-a", "is-active", 280),
      },
    },
    {
      title: { vi: "Ghi kết quả lần đầu", en: "Record the first result" }, kind: "concept",
      body: { vi: "Server đặt entry đang chạy và tạo đơn 42. Giả sử Client không nhận được phản hồi đầu.", en: "The server registers the pending result and creates order 42. Assume the first reply is lost." },
      lines: [13, 14, 15, 16], watch: { state: "Create 42" }, verdict: "run", fit: "all",
      scene: {
        ...state(["POST key-a", "no reply"], "create()", ["key-a: pending", "{qty:2}"], ["order 42", "count: 1"]),
        api: { text: "create()", cls: "is-active" },
        req: draw(),
        p1: go("req", "key-a"),
        a2k: draw(200),
        keys: { text: "key-a: pending", sub: "{qty:2}", cls: "is-active", delay: 340 },
        a2o: draw(440),
        orders: { text: "order 42", sub: "count: 1", cls: "is-active", delay: 640 },
        res: { p: 0.65, from: { p: 0 }, delay: 700, dur: 300, cls: "v-lt" },
        p2: { ...stay("res", "201", "is-bad", 700), at: 0.5, fx: { type: "shake", delay: 300 } },
      },
    },
    {
      title: { vi: "Dùng lại kết quả đã có", en: "Reuse the existing result" }, kind: "step",
      body: { vi: "Request cùng key chờ cùng Promise. Trong hệ thống nhiều instance, cần lưu key và kết quả bền vững với uniqueness và ranh giới transaction.", en: "The same key waits on the same promise. Across instances, persist the key and result with uniqueness and a transaction boundary." },
      lines: [8, 9, 10, 18], watch: { state: "Replay key-a" }, verdict: "run", fit: "all",
      scene: {
        ...state(["POST key-a", "retry"], "same promise", ["key-a: pending", "{qty:2}"], ["order 42", "count: 1"]),
        api: { text: "same promise", cls: "is-active", delay: 640 },
        keys: { text: "key-a: pending", sub: "{qty:2}", cls: "is-active", delay: 340 },
        req: draw(),
        p1: go("req", "key-a"),
        a2k: draw(200),
        p2: go("a2k", "key-a", "is-active", 240),
        k2a: draw(560, "v-eq"),
        p3: stay("k2a", "promise", "is-active", 600),
      },
    },
    {
      title: { vi: "Đối chiếu ID và số đơn", en: "Verify IDs and order count" }, kind: "answer",
      body: { vi: "Hai lượt cùng trả ID 42, và Map chỉ có một đơn. Cùng key với qty khác trả 409 trong demo.", en: "Both replies contain ID 42 and there is one stored order. Reusing the key with a different quantity returns 409 in the model." },
      lines: [20, 21], watch: { state: "42, 42 / 1" }, verdict: "ac", fit: "all",
      scene: {
        ...state(["42, 42", "both replies"], "create()", ["key-a → 42", "{qty:2}"], ["order 42", "count: 1"]),
        client: { text: "42, 42", sub: "both replies", cls: "is-good", delay: 640 },
        keys: { text: "key-a → 42", sub: "{qty:2}", cls: "is-good" },
        orders: { text: "order 42", sub: "count: 1", cls: "is-good", delay: 300 },
        res: draw(0, "v-eq"),
        p1: go("res", "42", "is-good"),
        p2: stay("res", "42", "is-good", 400),
        note: { text: "key-a + qty 3 → 409", cls: "is-warn", o: 1, from: { o: 0 }, delay: 900, dur: 300 },
      },
    },
    {
      title: { vi: "Xác định phạm vi và hạn dùng", en: "Define key scope and lifetime" }, kind: "recap",
      body: { vi: "Chạy demo rồi đổi key. Ở API thật, scope theo người gọi và operation, chuẩn hóa fingerprint và ghi chính sách giữ key.", en: "Run the demo and change the key. A real API scopes keys by caller and operation, canonicalizes fingerprints, and documents key retention." },
      lines: [6, 7, 8, 9], watch: { state: "Key scope" }, verdict: "ac", fit: "all",
      scene: {
        ...state(["key-a", "one operation"], "create()", ["key-a → 42", "fingerprint"], ["order 42", "count: 1"]),
        keys: { text: "key-a → 42", sub: "fingerprint", cls: "is-active", delay: 280, fx: { type: "hop", amp: 0.2 } },
        a2k: draw(0),
        note: { text: "caller + op + key · TTL", cls: "is-active", o: 1, from: { o: 0 }, delay: 560, dur: 300 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ title: "CLIENT", label: "POST key-a", sub: "qty: 2" }), x: -4.6, y: 0, shadow: true });
  scene.add("api", { shape: shapes.server({ title: "API", label: "same promise", w: 164 }), x: 0, y: 0, shadow: true });
  scene.add("orders", { shape: shapes.db({ title: "ORDERS", label: "—", sub: "count: 0" }), x: 4.6, y: 0, shadow: true });
  scene.add("keys", { shape: shapes.db({ title: "ENTRIES", label: "empty", sub: "no key yet" }), x: 0, y: 6.6, shadow: true });
  scene.add("note", { shape: shapes.pill({ text: "409" }), x: 0, y: -3.2, o: 0 });
  for (const id of ["p1", "p2", "p3"]) scene.add(id, { shape: shapes.packet({ text: "key-a" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.link("req", { from: "client", to: "api", anchor: "center", arrow: true, bend: 0.3 });
  scene.link("res", { from: "api", to: "client", anchor: "center", arrow: true, bend: 0.3 });
  scene.link("a2o", { from: "api", to: "orders", anchor: "center", arrow: true, bend: 0.1 });
  scene.link("a2k", { from: "api", to: "keys", anchor: "center", arrow: true, bend: 0.3 });
  scene.link("k2a", { from: "keys", to: "api", anchor: "center", arrow: true, bend: 0.3 });
}

import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Gắn khóa với một thao tác", en: "Associate a key with one operation" }, kind: "problem",
      body: { vi: "Client tạo khóa cho một lần tạo đơn. Hai lượt gửi lại dùng cùng key và payload.", en: "The client assigns a key to one order operation. Repeated sends use the same key and payload." },
      lines: [6, 7, 20], watch: { state: "POST key-a" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Ghi kết quả lần đầu", en: "Record the first result" }, kind: "concept",
      body: { vi: "Server đặt entry đang chạy và tạo đơn 42. Giả sử Client không nhận được phản hồi đầu.", en: "The server registers the pending result and creates order 42. Assume the first reply is lost." },
      lines: [13, 14, 15, 16], watch: { state: "Create 42" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Dùng lại kết quả đã có", en: "Reuse the existing result" }, kind: "step",
      body: { vi: "Request cùng key chờ cùng Promise. Trong hệ thống nhiều instance, cần lưu key và kết quả bền vững với uniqueness và ranh giới transaction.", en: "The same key waits on the same promise. Across instances, persist the key and result with uniqueness and a transaction boundary." },
      lines: [8, 9, 10, 18], watch: { state: "Replay key-a" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đối chiếu ID và số đơn", en: "Verify IDs and order count" }, kind: "answer",
      body: { vi: "Hai lượt cùng trả ID 42, và Map chỉ có một đơn. Cùng key với qty khác trả 409 trong demo.", en: "Both replies contain ID 42 and there is one stored order. Reusing the key with a different quantity returns 409 in the model." },
      lines: [20, 21], watch: { state: "42, 42 / 1" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Xác định phạm vi và hạn dùng", en: "Define key scope and lifetime" }, kind: "recap",
      body: { vi: "Chạy demo rồi đổi key. Ở API thật, scope theo người gọi và operation, chuẩn hóa fingerprint và ghi chính sách giữ key.", en: "Run the demo and change the key. A real API scopes keys by caller and operation, canonicalizes fingerprints, and documents key retention." },
      lines: [6, 7, 8, 9], watch: { state: "Key scope" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "POST key-a", w: 116, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Create 42", w: 106, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Replay key-a", w: 136, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "42, 42 / 1", w: 116, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Key scope", w: 106, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

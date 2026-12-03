import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "http-api", slug: "methods-and-status",
  title: { vi: "HTTP Method và Status Code", en: "Methods and status codes" },
  added: "2026-11-29",
  summary: { vi: "Client muốn tạo đơn, sau đó đọc lại bằng URL nhận được.", en: "The client creates an order and reads it back using the returned URL." },
  level: "basic", minutes: 8, time: "HTTP", memory: "Request / Response",
  goal: { vi: "Đối chiếu <code>404 Not Found</code>.", en: "Verify <code>404 Not Found</code>." },
  codeLang: "TypeScript",
  code: [
    "const orders = new Map&lt;number, {id: number}&gt;();",
    "function api(method: string, path: string) {",
    "  if (method === \"POST\" &amp;&amp; path === \"/orders\") {",
    "    const id = orders.size + 42;",
    "    orders.set(id, { id });",
    "    return Response.json({ id }, {status: 201, headers: {Location: \"/orders/\" + id}});",
    "  }",
    "  const id = Number(path.split(\"/\").at(-1));",
    "  return orders.has(id) ? Response.json(orders.get(id))",
    "    : Response.json({ error: \"not_found\" }, {status: 404});",
    "}",
    "for (const [method, path] of [[\"POST\",\"/orders\"],[\"GET\",\"/orders/42\"],[\"GET\",\"/orders/99\"]]) {",
    "  const res = api(method, path);",
    "  console.log(res.status, res.headers.get(\"location\") ?? \"-\");",
    "}",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "MDN", name: "HTTP response status codes", lv: "★☆☆", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Tạo và đọc tài nguyên", en: "Create and read a resource" }, kind: "problem",
      body: { vi: "Client muốn tạo đơn, sau đó đọc lại bằng URL nhận được.", en: "The client creates an order and reads it back using the returned URL." },
      lines: [2, 3], watch: { state: "POST /orders" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Trả Location khi tạo", en: "Return a Location" }, kind: "concept",
      body: { vi: "POST lưu đơn 42 và trả 201. Header <code>Location</code> trỏ tới <code>/orders/42</code>.", en: "POST stores order 42 and returns 201. The <code>Location</code> header points to <code>/orders/42</code>." },
      lines: [4, 5, 6], watch: { state: "201 Created" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Dùng URL đã nhận", en: "Follow the returned URL" }, kind: "step",
      body: { vi: "GET đọc đơn theo ID trong URL và trả 200 cùng JSON của đơn đó.", en: "GET reads the ID from the URL and returns 200 with the order JSON." },
      lines: [8, 9], watch: { state: "GET /orders/42" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Báo đơn không tồn tại", en: "Report a missing order" }, kind: "answer",
      body: { vi: "GET đơn 99 trả 404. Client dùng status để chọn cách xử lý lỗi.", en: "GET for order 99 returns 404. The client uses the status to decide how to handle the failure." },
      lines: [10], watch: { state: "404 Not Found" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Kiểm tra hợp đồng", en: "Check the HTTP contract" }, kind: "recap",
      body: { vi: "Chạy file bằng Node.js, rồi gọi các route đã triển khai qua <code>curl -i</code> để xem status, header và body cùng lúc.", en: "Run the file with Node.js, then call the deployed routes with <code>curl -i</code> to inspect status, headers, and body together." },
      lines: [12, 13, 14], watch: { state: "201 / 200 / 404" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "POST /orders", w: 136, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "201 Created", w: 126, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "GET /orders/42", w: 156, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "404 Not Found", w: 146, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "201 / 200 / 404", w: 166, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}

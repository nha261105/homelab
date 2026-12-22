import type { Lesson } from "../../../lib/types";

const httpScene = (client: string, apiSub: string, orders: string, rows: string, request: string, query: string, result: string, response: string) => ({
  client: { text: client },
  api: { text: "orders API", sub: apiSub },
  orders: { text: orders, sub: rows },
  reqPkt: { text: request, o: 0 },
  queryPkt: { text: query, o: 0 },
  rowPkt: { text: result, o: 0 },
  resPkt: { text: response, o: 0 },
  reqLink: { p: 0 }, resLink: { p: 0 }, queryLink: { p: 0 }, rowLink: { p: 0 },
});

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
  legend: [
    { cls: "acc", label: { vi: "request đang chạy", en: "request in flight" } },
    { cls: "ac", label: { vi: "đọc hoặc ghi xong", en: "read or write done" } },
    { cls: "wa", label: { vi: "không tìm thấy đơn", en: "order not found" } },
  ],
  entrance: ["client", "api", "orders"],
  steps: [
    {
      title: { vi: "Tạo và đọc tài nguyên", en: "Create and read a resource" }, kind: "problem",
      body: { vi: "Client muốn tạo đơn, sau đó đọc lại bằng URL nhận được.", en: "The client creates an order and reads it back using the returned URL." },
      lines: [2, 3], watch: { state: "POST /orders" }, verdict: "run", fit: "all",
      scene: {
        ...httpScene("POST /orders", "HTTP API", "0", "rows: 0", "POST", "INSERT", "42", "201"),
        client: { text: "POST /orders", cls: "is-active" },
        reqLink: { p: 1, from: { p: 0 }, dur: 280 },
        reqPkt: { text: "POST", follow: "reqLink", at: 0.58, from: { at: 0.12, o: 0 }, o: 1, dur: 360 },
      },
    },
    {
      title: { vi: "Trả Location khi tạo", en: "Return a Location" }, kind: "concept",
      body: { vi: "POST lưu đơn 42 và trả 201. Header <code>Location</code> trỏ tới <code>/orders/42</code>.", en: "POST stores order 42 and returns 201. The <code>Location</code> header points to <code>/orders/42</code>." },
      lines: [4, 5, 6], watch: { state: "201 Created" }, verdict: "run", fit: "all",
      scene: {
        ...httpScene("POST /orders", "Location /orders/42", "42", "rows: 1", "POST", "INSERT", "42", "201"),
        api: { text: "orders API", sub: "Location /orders/42", cls: "is-active" },
        orders: { text: "42", sub: "rows: 1", cls: "is-good", delay: 300, fx: { type: "hop", amp: 0.2 } },
        reqLink: { p: 1 }, queryLink: { p: 1, from: { p: 0 }, dur: 280 },
        resLink: { p: 1, from: { p: 0 }, delay: 460, dur: 280, cls: "v-eq" },
        reqPkt: { text: "POST", follow: "reqLink", at: 0.95, from: { at: 0.12, o: 1 }, o: 0, dur: 320 },
        queryPkt: { text: "INSERT", follow: "queryLink", at: 0.6, from: { at: 0.12, o: 0 }, o: 1, dur: 360 },
        resPkt: { text: "201", follow: "resLink", at: 0.58, from: { at: 0.12, o: 0 }, o: 1, dur: 360, delay: 500, cls: "is-good" },
      },
    },
    {
      title: { vi: "Dùng URL đã nhận", en: "Follow the returned URL" }, kind: "step",
      body: { vi: "GET đọc đơn theo ID trong URL và trả 200 cùng JSON của đơn đó.", en: "GET reads the ID from the URL and returns 200 with the order JSON." },
      lines: [8, 9], watch: { state: "GET /orders/42" }, verdict: "run", fit: "all",
      scene: {
        ...httpScene("GET /orders/42", "lookup id=42", "42", "rows: 1", "GET", "SELECT", "42", "200"),
        client: { text: "GET /orders/42", cls: "is-active" },
        api: { text: "orders API", sub: "lookup id=42", cls: "is-active" },
        orders: { text: "42", sub: "row found", cls: "is-good", delay: 500 },
        reqLink: { p: 1, from: { p: 0 }, dur: 260 },
        queryLink: { p: 1, from: { p: 0 }, delay: 200, dur: 260 },
        rowLink: { p: 1, from: { p: 0 }, delay: 520, dur: 260, cls: "v-eq" },
        resLink: { p: 1, from: { p: 0 }, delay: 820, dur: 260, cls: "v-eq" },
        reqPkt: { text: "GET", follow: "reqLink", at: 0.95, from: { at: 0.12, o: 1 }, o: 0, dur: 300 },
        queryPkt: { text: "SELECT", follow: "queryLink", at: 0.95, from: { at: 0.12, o: 1 }, o: 0, dur: 300, delay: 200 },
        rowPkt: { text: "42", follow: "rowLink", at: 0.58, from: { at: 0.12, o: 0 }, o: 1, dur: 300, delay: 520, cls: "is-good" },
        resPkt: { text: "200", follow: "resLink", at: 0.58, from: { at: 0.12, o: 0 }, o: 1, dur: 300, delay: 820, cls: "is-good" },
      },
    },
    {
      title: { vi: "Báo đơn không tồn tại", en: "Report a missing order" }, kind: "answer",
      body: { vi: "GET đơn 99 trả 404. Client dùng status để chọn cách xử lý lỗi.", en: "GET for order 99 returns 404. The client uses the status to decide how to handle the failure." },
      lines: [10], watch: { state: "404 Not Found" }, verdict: "ac", fit: "all",
      scene: {
        ...httpScene("GET /orders/99", "lookup id=99", "42", "id=99 miss", "GET", "SELECT", "∅", "404"),
        client: { text: "GET /orders/99", cls: "is-active" },
        api: { text: "orders API", sub: "lookup id=99", cls: "is-bad" },
        orders: { text: "42", sub: "id=99 miss", cls: "is-warn", delay: 500 },
        reqLink: { p: 1, from: { p: 0 }, dur: 260 },
        queryLink: { p: 1, from: { p: 0 }, delay: 200, dur: 260 },
        rowLink: { p: 1, from: { p: 0 }, delay: 400, dur: 260 },
        resLink: { p: 1, from: { p: 0 }, delay: 820, dur: 260, cls: "v-gt" },
        reqPkt: { text: "GET", follow: "reqLink", at: 0.95, from: { at: 0.12, o: 1 }, o: 0, dur: 300 },
        queryPkt: { text: "SELECT", follow: "queryLink", at: 0.95, from: { at: 0.12, o: 1 }, o: 0, dur: 300, delay: 200 },
        rowPkt: { text: "∅", follow: "rowLink", at: 0.58, from: { at: 0.12, o: 0 }, o: 1, dur: 300, delay: 520, cls: "is-warn" },
        resPkt: { text: "404", follow: "resLink", at: 0.58, from: { at: 0.12, o: 0 }, o: 1, dur: 300, delay: 820, cls: "is-bad" },
      },
    },
    {
      title: { vi: "Kiểm tra hợp đồng", en: "Check the HTTP contract" }, kind: "recap",
      body: { vi: "Chạy file bằng Node.js, rồi gọi các route đã triển khai qua <code>curl -i</code> để xem status, header và body cùng lúc.", en: "Run the file with Node.js, then call the deployed routes with <code>curl -i</code> to inspect status, headers, and body together." },
      lines: [12, 13, 14], watch: { state: "201 / 200 / 404" }, verdict: "ac", fit: "all",
      scene: {
        ...httpScene("HTTP client", "201 / 200 / 404", "42", "rows: 1", "POST / GET", "INSERT / SELECT", "42", "201 / 200 / 404"),
        client: { text: "HTTP client", cls: "is-good" },
        api: { text: "orders API", sub: "201 / 200 / 404", cls: "is-active" },
        orders: { text: "42", sub: "rows: 1", cls: "is-good" },
        reqLink: { p: 1 }, resLink: { p: 1, cls: "v-eq" }, queryLink: { p: 1 }, rowLink: { p: 1, cls: "v-eq" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ label: "POST /orders" }), x: -4.44, y: 0, shadow: true });
  scene.add("api", { shape: shapes.server({ label: "orders API", sub: "HTTP API", w: 148 }), x: 0, y: 0, shadow: true });
  scene.add("orders", { shape: shapes.db({ title: "ORDERS", label: "0", sub: "rows: 0", w: 148 }), x: 4.44, y: 0, shadow: true });
  scene.add("reqPkt", { shape: shapes.packet({ text: "POST", icon: "doc" }), x: -4.44, y: 0, o: 0, at: 0.5 });
  scene.add("queryPkt", { shape: shapes.packet({ text: "INSERT", icon: "table" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("rowPkt", { shape: shapes.packet({ text: "42", icon: "table" }), x: 4.44, y: 0, o: 0, at: 0.5 });
  scene.add("resPkt", { shape: shapes.packet({ text: "201" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.link("reqLink", { from: "client", to: "api", anchor: "center", arrow: true, bend: 0.18 });
  scene.link("resLink", { from: "api", to: "client", anchor: "center", arrow: true, bend: -0.18 });
  scene.link("queryLink", { from: "api", to: "orders", anchor: "center", arrow: true, bend: 0.18 });
  scene.link("rowLink", { from: "orders", to: "api", anchor: "center", arrow: true, bend: -0.18 });
}
